package com.mkvstudio.android.core.storage

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Environment
import android.os.StatFs
import android.os.SystemClock
import android.provider.DocumentsContract
import android.provider.OpenableColumns
import androidx.documentfile.provider.DocumentFile
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

data class UriMeta(
    val displayName: String,
    val sizeBytes: Long
)

data class StagedFile(
    val file: File,
    val displayName: String,
    val sizeBytes: Long,
    val isDirectPath: Boolean
)

/**
 * Bridges Android Storage Access Framework (SAF) URIs with native POSIX file paths
 * required by mkvmerge, mkvextract, mkvpropedit, and mkvinfo.
 */
class SafStorageHelper(private val context: Context) {

    val stagingDir: File
        get() = File(context.cacheDir, "mkv_staging").apply { mkdirs() }

    val outputDir: File
        get() = File(context.getExternalFilesDir(null) ?: context.filesDir, "MKVStudio").apply { mkdirs() }

    fun queryMeta(uri: Uri): UriMeta {
        var name: String? = null
        var size = -1L
        runCatching {
            context.contentResolver.query(
                uri,
                arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE),
                null,
                null,
                null
            )?.use { c ->
                if (c.moveToFirst()) {
                    val nameIdx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                    if (nameIdx >= 0) name = c.getString(nameIdx)
                    val sizeIdx = c.getColumnIndex(OpenableColumns.SIZE)
                    if (sizeIdx >= 0 && !c.isNull(sizeIdx)) size = c.getLong(sizeIdx)
                }
            }
        }
        val fallbackName = uri.lastPathSegment?.substringAfterLast('/')?.substringAfterLast(':') ?: "media.mkv"
        return UriMeta(
            displayName = name?.takeIf { it.isNotBlank() } ?: fallbackName,
            sizeBytes = size
        )
    }

    fun hasAllFilesAccess(): Boolean {
        return if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
            Environment.isExternalStorageManager()
        } else {
            Environment.getExternalStorageDirectory().canWrite()
        }
    }

    fun tryResolveDirectReadableFile(uri: Uri): File? {
        if (uri.scheme.equals("file", ignoreCase = true)) {
            val path = uri.path ?: return null
            val f = File(path)
            if (f.exists() && f.isFile && f.canRead()) return f
        }
        // Fast zero-copy path for primary external storage, SD cards, and raw downloads URIs
        runCatching {
            if (DocumentsContract.isDocumentUri(context, uri)) {
                val docId = DocumentsContract.getDocumentId(uri)
                when (uri.authority) {
                    "com.android.externalstorage.documents" -> {
                        val parts = docId.split(":", limit = 2)
                        if (parts.size == 2) {
                            val vol = parts[0]
                            val rel = parts[1].trimStart('/')
                            val candidate = when {
                                vol.equals("primary", ignoreCase = true) ->
                                    File(Environment.getExternalStorageDirectory(), rel)
                                vol.equals("home", ignoreCase = true) ->
                                    File(File(Environment.getExternalStorageDirectory(), "Documents"), rel)
                                else ->
                                    File("/storage/$vol", rel)
                            }
                            if (candidate.exists() && candidate.isFile && candidate.canRead()) {
                                return candidate
                            }
                        }
                    }
                    "com.android.providers.downloads.documents" -> {
                        if (docId.startsWith("raw:", ignoreCase = true)) {
                            val candidate = File(docId.removePrefix("raw:"))
                            if (candidate.exists() && candidate.isFile && candidate.canRead()) {
                                return candidate
                            }
                        }
                    }
                }
            }
        }
        // MediaStore _data fallback when Direct Storage Access is granted
        if (hasAllFilesAccess()) {
            runCatching {
                context.contentResolver.query(uri, arrayOf("_data"), null, null, null)?.use { c ->
                    if (c.moveToFirst()) {
                        val idx = c.getColumnIndex("_data")
                        if (idx >= 0) {
                            val p = c.getString(idx)
                            if (!p.isNullOrBlank()) {
                                val f = File(p)
                                if (f.exists() && f.isFile && f.canRead()) return f
                            }
                        }
                    }
                }
            }
        }
        return null
    }

    fun getAvailableOutputSpaceBytes(): Long = getAvailableSpaceForPath(outputDir.absolutePath)

    fun getAvailableSpaceForPath(path: String): Long = runCatching {
        var dir = File(path)
        if (dir.isFile) dir = dir.parentFile ?: outputDir
        while (!dir.exists() && dir.parentFile != null) {
            dir = dir.parentFile!!
        }
        StatFs(dir.absolutePath).availableBytes
    }.getOrDefault(0L)

    private fun isInsideDir(path: String, dir: File): Boolean = runCatching {
        val target = File(path).canonicalPath
        val root = dir.canonicalPath.trimEnd(File.separatorChar) + File.separator
        target.startsWith(root) || target == dir.canonicalPath
    }.getOrDefault(false)

    private fun fileTreeSize(file: File): Long {
        if (!file.exists()) return 0L
        if (file.isFile) return file.length()
        return file.listFiles()?.sumOf { fileTreeSize(it) } ?: 0L
    }

    private fun deleteRecursivelyAndMeasure(file: File): Long {
        if (!file.exists()) return 0L
        val sz = fileTreeSize(file)
        return if (file.deleteRecursively()) sz else 0L
    }

    fun clearStagedContainers() {
        stagingDir.listFiles()?.forEach { f ->
            if (f.isFile && f.name.startsWith("primary_")) {
                f.delete()
            }
        }
    }

    fun getCacheUsageBytes(
        keepPaths: Set<String> = emptySet(),
        deletableOutputPaths: Set<String> = emptySet()
    ): Long {
        var total = 0L
        stagingDir.listFiles()?.forEach { f ->
            if (f.absolutePath !in keepPaths) {
                total += fileTreeSize(f)
            }
        }
        // Stray temp files placed directly in app cacheDir by native MKVToolNix tools
        context.cacheDir.listFiles()?.forEach { f ->
            if (f.isFile && f.absolutePath !in keepPaths) {
                total += f.length()
            }
        }
        // Completed outputs already safely saved to device storage or failed/cancelled outputs
        deletableOutputPaths.forEach { path ->
            if (path !in keepPaths) {
                val f = File(path)
                if (f.exists() && isInsideDir(f.absolutePath, outputDir)) {
                    total += fileTreeSize(f)
                }
            }
        }
        return total
    }

    fun clearUnnecessaryCaches(
        keepPaths: Set<String> = emptySet(),
        deletableOutputPaths: Set<String> = emptySet()
    ): Long {
        var freed = 0L
        stagingDir.listFiles()?.forEach { f ->
            if (f.absolutePath !in keepPaths) {
                freed += deleteRecursivelyAndMeasure(f)
            }
        }
        context.cacheDir.listFiles()?.forEach { f ->
            if (f.isFile && f.absolutePath !in keepPaths) {
                val len = f.length()
                if (f.delete()) freed += len
            }
        }
        deletableOutputPaths.forEach { path ->
            if (path !in keepPaths) {
                val f = File(path)
                if (f.exists() && isInsideDir(f.absolutePath, outputDir)) {
                    freed += deleteRecursivelyAndMeasure(f)
                }
            }
        }
        return freed
    }

    fun deleteSavedOutputIfInternal(outputPath: String, protectedPaths: Set<String>): Long {
        if (outputPath in protectedPaths) return 0L
        val f = File(outputPath)
        if (!f.exists()) return 0L
        val isTempSibling = f.name.startsWith(".tmp_overwrite_")
        if (!isInsideDir(f.absolutePath, outputDir) && !isTempSibling) return 0L
        return deleteRecursivelyAndMeasure(f)
    }

    fun clearTemporaryCache(keepPaths: Set<String> = emptySet()): Long {
        return clearUnnecessaryCaches(keepPaths = keepPaths)
    }

    suspend fun readTextFromUri(uri: Uri): String = withContext(Dispatchers.IO) {
        context.contentResolver.openInputStream(uri)?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }
            ?: error("Android denied read access to the selected chapter file.")
    }

    fun isInsideStagingDir(path: String): Boolean {
        return isInsideDir(path, stagingDir)
    }

    suspend fun stageInputUri(
        uri: Uri,
        isPrimaryContainer: Boolean = false,
        onProgress: ((Int) -> Unit)? = null
    ): StagedFile = withContext(Dispatchers.IO) {
        // Request READ | WRITE persistable permission so we can overwrite the original MKV later;
        // fall back cleanly to READ-only if the document provider rejects write grants.
        val writeGranted = runCatching {
            context.contentResolver.takePersistableUriPermission(
                uri,
                Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
            )
            true
        }.getOrDefault(false)
        if (!writeGranted) {
            runCatching {
                context.contentResolver.takePersistableUriPermission(
                    uri,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION
                )
            }
        }

        val meta = queryMeta(uri)

        val direct = tryResolveDirectReadableFile(uri)
        if (direct != null) {
            onProgress?.invoke(100)
            return@withContext StagedFile(
                file = direct,
                displayName = meta.displayName,
                sizeBytes = if (meta.sizeBytes > 0) meta.sizeBytes else direct.length(),
                isDirectPath = true
            )
        }

        if (isPrimaryContainer) {
            clearStagedContainers()
        }

        val safeName = meta.displayName.replace(Regex("[^a-zA-Z0-9._-]"), "_")
        val prefix = if (isPrimaryContainer) "primary_" else "ext_"
        val target = File(stagingDir, "${prefix}${System.currentTimeMillis()}_$safeName")

        val freeBytes = getAvailableSpaceForPath(stagingDir.absolutePath)
        if (meta.sizeBytes > 0L && freeBytes > 0L && freeBytes < meta.sizeBytes + (32L * 1024L * 1024L)) {
            error("Not enough free cache space to import ${meta.displayName}. Grant Direct Storage Access to open it zero-copy without copying.")
        }

        val input = context.contentResolver.openInputStream(uri)
            ?: error("Android denied read access to ${meta.displayName}. Please pick the file via the system file picker.")

        var copied = 0L
        var lastPct = -1
        var lastReportMs = 0L
        try {
            val ctx = currentCoroutineContext()
            input.use { inp ->
                target.outputStream().use { out ->
                    val buffer = ByteArray(1024 * 1024)
                    while (true) {
                        ctx.ensureActive()
                        val read = inp.read(buffer)
                        if (read <= 0) break
                        out.write(buffer, 0, read)
                        copied += read
                        if (meta.sizeBytes > 0) {
                            val pct = ((copied * 100L) / meta.sizeBytes).toInt().coerceIn(0, 100)
                            val nowMs = SystemClock.elapsedRealtime()
                            if ((pct != lastPct && nowMs - lastReportMs >= 80L) || pct == 100) {
                                lastPct = pct
                                lastReportMs = nowMs
                                onProgress?.invoke(pct)
                            }
                        }
                    }
                }
            }
        } catch (t: Throwable) {
            runCatching { target.delete() }
            throw t
        }
        onProgress?.invoke(100)
        StagedFile(
            file = target,
            displayName = meta.displayName,
            sizeBytes = if (copied > 0) copied else target.length(),
            isDirectPath = false
        )
    }

    /**
     * Copies a read-only container into app-writable output storage so mkvpropedit
     * can modify headers/chapters even on Android 11+ Scoped Storage files.
     */
    suspend fun makeWritableCopy(sourcePath: String, displayName: String): File =
        withContext(Dispatchers.IO) {
            val src = File(sourcePath)
            val safeBase = displayName.substringBeforeLast('.').replace(Regex("[^a-zA-Z0-9._-]"), "_")
            val ext = displayName.substringAfterLast('.', "mkv").lowercase()
            val target = File(outputDir, "${safeBase}_edited.$ext")
            src.inputStream().use { inp ->
                target.outputStream().use { out ->
                    inp.copyTo(out, bufferSize = 1024 * 1024)
                }
            }
            target
        }

    /**
     * Safely overwrites the original MKV file from a completed temporary output file.
     * Supports both direct filesystem paths (atomic rename/swap or truncate write) and
     * Android Scoped Storage SAF content:// URIs using "wt" truncation mode.
     */
    suspend fun overwriteOriginalFile(
        sourceFile: File,
        originalDirectPath: String?,
        originalUriString: String?,
        onProgress: ((percent: Int, etaSeconds: Long?, stageLabel: String, indeterminate: Boolean) -> Unit)? = null
    ): Result<Long> = withContext(Dispatchers.IO) {
        runCatching {
            require(sourceFile.exists() && sourceFile.length() > 0L) {
                "Completed output file is missing or empty."
            }
            val totalBytes = sourceFile.length()
            val startMs = SystemClock.elapsedRealtime()
            var lastPct = -1
            var lastReportMs = 0L
            onProgress?.invoke(0, null, "Preparing target file...", true)

            fun reportCopyProgress(copied: Long, stageLabel: String, maxPct: Int) {
                val nowMs = SystemClock.elapsedRealtime()
                val pct = ((copied * maxPct.toLong()) / totalBytes).toInt().coerceIn(0, maxPct)
                if (pct != lastPct || nowMs - lastReportMs >= 200L) {
                    lastPct = pct
                    lastReportMs = nowMs
                    val elapsedSec = (nowMs - startMs) / 1000.0
                    val etaSec = if (elapsedSec >= 0.25 && copied > 0L) {
                        val bytesPerSec = copied / elapsedSec
                        val remaining = (totalBytes - copied).coerceAtLeast(0L)
                        if (remaining == 0L) 0L
                        else (remaining / bytesPerSec).toLong().coerceAtLeast(1L)
                    } else null
                    onProgress?.invoke(pct, etaSec, stageLabel, false)
                }
            }

            // Path A: Direct writable file on external storage outside internal staging cache
            if (!originalDirectPath.isNullOrBlank()) {
                val target = File(originalDirectPath)
                if (target.absolutePath == sourceFile.absolutePath) {
                    onProgress?.invoke(100, 0L, "Already in place", false)
                    return@runCatching totalBytes
                }
                if (target.exists() && target.canWrite() && !isInsideStagingDir(target.absolutePath)) {
                    // Attempt fast same-filesystem atomic swap first
                    onProgress?.invoke(25, null, "Attempting instant file swap...", true)
                    val backup = File(target.parentFile, ".${target.name}.mkvstudio_bak")
                    val swapped = runCatching {
                        if (backup.exists()) backup.delete()
                        if (target.renameTo(backup)) {
                            if (sourceFile.renameTo(target)) {
                                onProgress?.invoke(90, null, "Removing backup copy...", true)
                                backup.delete()
                                true
                            } else {
                                backup.renameTo(target)
                                false
                            }
                        } else {
                            false
                        }
                    }.getOrDefault(false)

                    if (swapped) {
                        onProgress?.invoke(96, 0L, "Swap complete", false)
                        return@runCatching target.length()
                    }

                    // Safe cross-filesystem copy using zero-copy FileChannel.transferTo (4MB chunks)
                    val ctx = currentCoroutineContext()
                    val parent = target.parentFile
                    if (parent != null && parent.canWrite()) {
                        val tmpSibling = File(parent, ".${target.name}.mkvstudio_tmp_${System.currentTimeMillis()}")
                        try {
                            var copied = 0L
                            onProgress?.invoke(0, null, "Step 1/4 · Fast copying temp file", false)
                            FileInputStream(sourceFile).use { inp ->
                                FileOutputStream(tmpSibling).use { out ->
                                    val srcCh = inp.channel
                                    val dstCh = out.channel
                                    val chunkSize = 4L * 1024L * 1024L
                                    while (copied < totalBytes) {
                                        ctx.ensureActive()
                                        val transferred = srcCh.transferTo(
                                            copied,
                                            minOf(chunkSize, totalBytes - copied),
                                            dstCh
                                        )
                                        if (transferred <= 0L) break
                                        copied += transferred
                                        reportCopyProgress(copied, "Step 1/4 · Fast copying temp file", 82)
                                    }
                                    onProgress?.invoke(86, null, "Step 2/4 · Flushing to storage...", true)
                                    out.flush()
                                    runCatching { out.fd.sync() }
                                }
                            }
                            ctx.ensureActive()
                            onProgress?.invoke(91, null, "Step 3/4 · Verifying integrity...", true)
                            if (copied != totalBytes) {
                                error("Incomplete write during overwrite (copied $copied of $totalBytes bytes). Original file was kept safe.")
                            }
                            onProgress?.invoke(95, null, "Step 4/4 · Replacing original...", true)
                            if (backup.exists()) backup.delete()
                            if (target.renameTo(backup)) {
                                if (tmpSibling.renameTo(target)) {
                                    backup.delete()
                                    onProgress?.invoke(97, 0L, "Finalizing overwrite...", true)
                                    return@runCatching target.length()
                                } else {
                                    backup.renameTo(target)
                                    error("Could not finalize file swap. Original file was restored safely.")
                                }
                            } else {
                                error("Could not replace original file safely. Your output is still preserved.")
                            }
                        } catch (t: Throwable) {
                            runCatching { tmpSibling.delete() }
                            throw t
                        }
                    } else {
                        error("Target folder does not allow safe temporary file creation. Tap the job card to save a copy instead.")
                    }
                }
            }

            // Path B: Android SAF content:// URI write-back with FileChannel fast path (4MB chunks)
            val uriStr = originalUriString
                ?: error("Original file URI is unavailable. Tap the job card to save a copy instead.")
            val uri = Uri.parse(uriStr)
            val ctx = currentCoroutineContext()
            ctx.ensureActive()
            onProgress?.invoke(0, null, "Opening original file for write...", true)
            val outStream = runCatching {
                context.contentResolver.openOutputStream(uri, "wt")
            }.getOrNull()
                ?: runCatching {
                    context.contentResolver.openOutputStream(uri, "w")
                }.getOrNull()
                ?: error("Android denied write permission to overwrite the original file. Tap the job card to save a copy to a folder instead.")

            var copied = 0L
            onProgress?.invoke(0, null, "Step 1/3 · Writing original", false)
            outStream.use { out ->
                FileInputStream(sourceFile).use { inp ->
                    if (out is FileOutputStream) {
                        val srcCh = inp.channel
                        val dstCh = out.channel
                        val chunkSize = 4L * 1024L * 1024L
                        var usedChannel = true
                        while (copied < totalBytes) {
                            ctx.ensureActive()
                            val transferred = runCatching {
                                srcCh.transferTo(copied, minOf(chunkSize, totalBytes - copied), dstCh)
                            }.getOrElse {
                                usedChannel = false
                                -1L
                            }
                            if (!usedChannel) break
                            if (transferred <= 0L) break
                            copied += transferred
                            reportCopyProgress(copied, "Step 1/3 · Writing original", 86)
                        }
                        if (!usedChannel) {
                            // Seek back to start and fall back to 4MB stream copy if provider rejects sendfile
                            runCatching { srcCh.position(0L); dstCh.position(0L) }
                            copied = 0L
                            val buffer = ByteArray(4 * 1024 * 1024)
                            while (true) {
                                ctx.ensureActive()
                                val read = inp.read(buffer)
                                if (read <= 0) break
                                out.write(buffer, 0, read)
                                copied += read
                                reportCopyProgress(copied, "Step 1/3 · Writing original", 86)
                            }
                        }
                    } else {
                        val buffer = ByteArray(4 * 1024 * 1024)
                        while (true) {
                            ctx.ensureActive()
                            val read = inp.read(buffer)
                            if (read <= 0) break
                            out.write(buffer, 0, read)
                            copied += read
                            reportCopyProgress(copied, "Step 1/3 · Writing original", 86)
                        }
                    }
                    onProgress?.invoke(90, null, "Step 2/3 · Flushing to storage...", true)
                    out.flush()
                    if (out is FileOutputStream) {
                        runCatching { out.fd.sync() }
                    }
                }
            }
            ctx.ensureActive()
            onProgress?.invoke(94, null, "Step 3/3 · Verifying bytes...", true)
            if (copied != totalBytes) {
                error("Incomplete SAF write (copied $copied of $totalBytes bytes). Completed temp output was preserved.")
            }
            onProgress?.invoke(96, 0L, "Finalizing overwrite...", true)
            copied
        }
    }

    /**
     * Replaces an active staged cache file with the freshly muxed output so subsequent
     * edits in the same session see the updated MKV without keeping two copies on disk.
     */
    suspend fun replaceStagedFileAndDeleteSource(
        sourceFile: File,
        stagedPath: String,
        onProgress: ((percent: Int) -> Unit)? = null
    ): Boolean =
        withContext(Dispatchers.IO) {
            if (!sourceFile.exists() || sourceFile.absolutePath == stagedPath) return@withContext true
            val staged = File(stagedPath)
            if (!isInsideStagingDir(staged.absolutePath)) return@withContext false
            runCatching {
                if (staged.exists()) staged.delete()
                if (sourceFile.renameTo(staged)) {
                    onProgress?.invoke(100)
                    return@runCatching true
                }
                val total = sourceFile.length().coerceAtLeast(1L)
                var copied = 0L
                var lastPct = -1
                val ctx = currentCoroutineContext()
                FileInputStream(sourceFile).use { inp ->
                    FileOutputStream(staged).use { out ->
                        val srcCh = inp.channel
                        val dstCh = out.channel
                        val chunkSize = 4L * 1024L * 1024L
                        while (copied < total) {
                            ctx.ensureActive()
                            val transferred = srcCh.transferTo(copied, minOf(chunkSize, total - copied), dstCh)
                            if (transferred <= 0L) break
                            copied += transferred
                            val pct = ((copied * 100L) / total).toInt().coerceIn(0, 100)
                            if (pct != lastPct) {
                                lastPct = pct
                                onProgress?.invoke(pct)
                            }
                        }
                        out.flush()
                    }
                }
                sourceFile.delete()
                onProgress?.invoke(100)
                true
            }.getOrDefault(false)
        }

    suspend fun exportToTreeUri(
        sourcePath: String,
        treeUri: Uri,
        overwriteExisting: Boolean = true,
        onProgress: ((percent: Int, etaSeconds: Long?, stageLabel: String, indeterminate: Boolean) -> Unit)? = null
    ): Int =
        withContext(Dispatchers.IO) {
            val tree = DocumentFile.fromTreeUri(context, treeUri) ?: return@withContext 0
            val src = File(sourcePath)
            val filesToCopy = if (src.isDirectory) {
                src.listFiles()?.filter { it.isFile && it.length() > 0L }?.sortedBy { it.name } ?: emptyList()
            } else if (src.exists() && src.length() > 0L) {
                listOf(src)
            } else {
                emptyList()
            }
            if (filesToCopy.isEmpty()) return@withContext 0

            val totalBytes = filesToCopy.sumOf { it.length() }.coerceAtLeast(1L)
            var copiedBytes = 0L
            val startMs = SystemClock.elapsedRealtime()
            var lastPct = -1
            var lastReportMs = 0L
            onProgress?.invoke(0, null, "Preparing destination folder...", true)

            var exported = 0
            val buffer = ByteArray(2 * 1024 * 1024)
            filesToCopy.forEach { f ->
                val cleanName = f.name.removePrefix(".tmp_overwrite_")
                    .let { n ->
                        // Strip leading timestamp prefix if this was an internal overwrite fallback file
                        val idx = n.indexOf('_')
                        if (f.name.startsWith(".tmp_overwrite_") && idx in 10..16 && n.substring(0, idx).all { it.isDigit() }) {
                            n.substring(idx + 1)
                        } else {
                            n
                        }
                    }
                val mime = when (f.extension.lowercase()) {
                    "mkv" -> "video/x-matroska"
                    "mka" -> "audio/x-matroska"
                    "mks" -> "application/octet-stream"
                    "webm" -> "video/webm"
                    "xml" -> "application/xml"
                    "srt", "ass", "ssa", "vtt", "txt", "cue" -> "text/plain"
                    else -> "application/octet-stream"
                }

                val existingDoc = if (overwriteExisting) tree.findFile(cleanName) else null
                var outStream = if (existingDoc != null && existingDoc.isFile) {
                    runCatching { context.contentResolver.openOutputStream(existingDoc.uri, "wt") }.getOrNull()
                } else null

                var createdDoc: DocumentFile? = null
                if (outStream == null) {
                    // Create and finish writing the new file BEFORE deleting any existing document
                    val tempName = if (existingDoc != null && existingDoc.isFile) ".tmp_${System.currentTimeMillis()}_$cleanName" else cleanName
                    val doc = tree.createFile(mime, tempName) ?: return@forEach
                    createdDoc = doc
                    outStream = context.contentResolver.openOutputStream(doc.uri)
                    if (outStream == null) {
                        runCatching { doc.delete() }
                        return@forEach
                    }
                }

                val ctx = currentCoroutineContext()
                var fileWritten = 0L
                try {
                    outStream.use { out ->
                        f.inputStream().use { inp ->
                            while (true) {
                                ctx.ensureActive()
                                val read = inp.read(buffer)
                                if (read <= 0) break
                                out.write(buffer, 0, read)
                                fileWritten += read
                                copiedBytes += read
                                val nowMs = SystemClock.elapsedRealtime()
                                val pct = ((copiedBytes * 90L) / totalBytes).toInt().coerceIn(0, 90)
                                if (pct != lastPct || nowMs - lastReportMs >= 250L) {
                                    lastPct = pct
                                    lastReportMs = nowMs
                                    val elapsedSec = (nowMs - startMs) / 1000.0
                                    val etaSec = if (elapsedSec >= 0.25 && copiedBytes > 0L) {
                                        val bytesPerSec = copiedBytes / elapsedSec
                                        val remaining = (totalBytes - copiedBytes).coerceAtLeast(0L)
                                        if (remaining == 0L) 0L
                                        else (remaining / bytesPerSec).toLong().coerceAtLeast(1L)
                                    } else null
                                    onProgress?.invoke(pct, etaSec, "Copying to folder", false)
                                }
                            }
                        }
                        onProgress?.invoke(94, null, "Flushing buffers to folder...", true)
                        out.flush()
                    }
                    if (createdDoc != null && existingDoc != null && existingDoc.isFile) {
                        onProgress?.invoke(97, null, "Replacing existing file...", true)
                        runCatching { existingDoc.delete() }
                        runCatching { createdDoc.renameTo(cleanName) }
                    }
                    if (fileWritten == f.length()) exported++
                } catch (t: Throwable) {
                    if (createdDoc != null) runCatching { createdDoc.delete() }
                    throw t
                }
            }
            if (exported > 0) {
                onProgress?.invoke(100, 0L, "Saved", false)
            }
            exported
        }

    suspend fun writeChaptersXml(xmlContent: String, fileName: String = "chapters_${System.currentTimeMillis()}.xml"): File =
        withContext(Dispatchers.IO) {
            stagingDir.mkdirs()
            File(stagingDir, fileName).apply { writeText(xmlContent, Charsets.UTF_8) }
        }

    suspend fun writeTagsXml(xmlContent: String, fileName: String = "global_tags_${System.currentTimeMillis()}.xml"): File =
        withContext(Dispatchers.IO) {
            stagingDir.mkdirs()
            File(stagingDir, fileName).apply { writeText(xmlContent, Charsets.UTF_8) }
        }
}
