package com.mkvstudio.android.core.engine

import android.content.Context
import android.media.MediaExtractor
import android.media.MediaFormat
import android.os.Build
import com.mkvstudio.android.data.model.IdentifyResult
import com.mkvstudio.android.data.model.MkvIdentifyResponse
import com.mkvstudio.android.data.model.MkvTool
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import java.io.BufferedReader
import java.io.File
import java.io.InputStreamReader
import java.io.RandomAccessFile
import java.util.concurrent.ConcurrentHashMap

data class TrackSizeScanResult(
    val byTrackNumber: Map<Int, Long> = emptyMap(),
    val byOrder: List<Long> = emptyList(),
    val byTypeOrder: Map<String, List<Long>> = emptyMap(),
    val isEstimated: Boolean = false
)

sealed interface ExecutionEvent {
    data class Progress(val percent: Int) : ExecutionEvent
    data class LogLine(val line: String) : ExecutionEvent
    data class Completed(val exitCode: Int) : ExecutionEvent
    data class Failed(val error: String) : ExecutionEvent
}

class MkvBinaryRunner(private val context: Context) {

    private val activeProcesses = ConcurrentHashMap<String, Process>()

    private val json = Json {
        ignoreUnknownKeys = true
        isLenient = true
        coerceInputValues = true
    }

    val nativeLibDir: File
        get() = File(context.applicationInfo.nativeLibraryDir)

    fun resolveBinary(tool: MkvTool): File {
        return File(nativeLibDir, tool.binaryName)
    }

    fun areBinariesAvailable(): Map<MkvTool, Boolean> {
        return MkvTool.entries.associateWith { tool ->
            val f = resolveBinary(tool)
            f.exists() && f.canExecute()
        }
    }

    suspend fun queryToolVersions(): Map<MkvTool, String> = withContext(Dispatchers.IO) {
        MkvTool.entries.associateWith { tool ->
            val binary = resolveBinary(tool)
            if (!binary.exists() || !binary.canExecute()) {
                "Not installed"
            } else {
                runCatching {
                    val pb = ProcessBuilder(binary.absolutePath, "--version").apply {
                        configureEnv(this)
                        redirectErrorStream(true)
                    }
                    val proc = pb.start()
                    val firstLine = try {
                        BufferedReader(InputStreamReader(proc.inputStream)).use { reader ->
                            generateSequence { reader.readLine() }
                                .map { it.trim() }
                                .firstOrNull { it.isNotEmpty() }
                        }
                    } finally {
                        proc.destroyForcibly()
                        runCatching { proc.waitFor() }
                    }
                    firstLine ?: "Installed"
                }.getOrElse { "Installed" }
            }
        }
    }

    private fun configureEnv(pb: ProcessBuilder) {
        val env = pb.environment()
        env["LD_LIBRARY_PATH"] = nativeLibDir.absolutePath
        env["TMPDIR"] = context.cacheDir.absolutePath
        env["TEMP"] = context.cacheDir.absolutePath
        env["HOME"] = context.filesDir.absolutePath
        env["XDG_CONFIG_HOME"] = context.filesDir.absolutePath
        env["XDG_CACHE_HOME"] = context.cacheDir.absolutePath
        // Use built-in POSIX C locale (English) and never pass MKVTOOLNIX_UI_LANGUAGE
        // so Boost.Locale / gettext never fails looking for missing Termux .mo files.
        env["LANG"] = "C"
        env["LC_ALL"] = "C"
        env.remove("MKVTOOLNIX_UI_LANGUAGE")
        env.remove("LANGUAGE")
    }

    suspend fun identifyContainer(filePath: String): Result<IdentifyResult> =
        withContext(Dispatchers.IO) {
            runCatching {
                val binary = resolveBinary(MkvTool.MKVMERGE)
                require(binary.exists()) {
                    "mkvmerge binary missing in ${nativeLibDir.absolutePath}"
                }
                val inputFile = File(filePath)
                require(inputFile.exists() && inputFile.canRead()) {
                    "Cannot read input file: ${inputFile.name}"
                }

                val pb = ProcessBuilder(binary.absolutePath, "-J", filePath).apply {
                    configureEnv(this)
                    redirectErrorStream(false)
                }
                val proc = pb.start()
                val (stdout, stderr, code) = try {
                    val outErr = coroutineScope {
                        val outDeferred = async(Dispatchers.IO) {
                            proc.inputStream.bufferedReader().use { it.readText() }
                        }
                        val errDeferred = async(Dispatchers.IO) {
                            proc.errorStream.bufferedReader().use { it.readText() }
                        }
                        outDeferred.await() to errDeferred.await()
                    }
                    Triple(outErr.first, outErr.second, proc.waitFor())
                } catch (ce: CancellationException) {
                    proc.destroyForcibly()
                    runCatching { proc.waitFor() }
                    throw ce
                } finally {
                    if (proc.isAlive) {
                        proc.destroyForcibly()
                        runCatching { proc.waitFor() }
                    }
                }
                val jsonStart = stdout.indexOf('{')
                if (jsonStart < 0) {
                    val detail = stderr.ifBlank { stdout }.trim().take(300)
                    error("mkvmerge -J failed (exit $code): ${detail.ifBlank { "No JSON returned" }}")
                }
                val cleanJson = stdout.substring(jsonStart)
                val parsed = json.decodeFromString(MkvIdentifyResponse.serializer(), cleanJson)
                if (!parsed.container.recognized && parsed.tracks.isEmpty()) {
                    val errText = parsed.errors.joinToString("; ").ifBlank {
                        stderr.ifBlank { "File is not a supported Matroska / media container." }
                    }
                    error(errText)
                }
                IdentifyResult(parsed = parsed, rawJson = cleanJson)
            }
        }

    /**
     * Reads only the leading header/segment lines from mkvinfo and terminates the process
     * immediately so multi-gigabyte 4K MKV files never hang or exhaust memory.
     */
    suspend fun inspectEbmlTree(filePath: String, maxLines: Int = 140): Result<String> =
        withContext(Dispatchers.IO) {
            runCatching {
                val binary = resolveBinary(MkvTool.MKVINFO)
                require(binary.exists()) { "mkvinfo binary missing" }
                val pb = ProcessBuilder(binary.absolutePath, filePath).apply {
                    configureEnv(this)
                    redirectErrorStream(true)
                }
                val proc = pb.start()
                val sb = StringBuilder()
                var count = 0
                try {
                    BufferedReader(InputStreamReader(proc.inputStream)).use { reader ->
                        while (count < maxLines) {
                            val line = reader.readLine() ?: break
                            sb.appendLine(line)
                            count++
                        }
                    }
                } finally {
                    proc.destroyForcibly()
                    runCatching { proc.waitFor() }
                }
                if (count >= maxLines) {
                    sb.appendLine("... (truncated at $maxLines EBML lines)")
                }
                sb.toString().trim()
            }
        }

    /**
     * Extracts existing chapters XML from a Matroska container into a temp file
     * so the Chapter Editor displays the container's real chapter atoms.
     */
    suspend fun extractChaptersXml(filePath: String, outFile: File): Result<String> =
        withContext(Dispatchers.IO) {
            runCatching {
                val binary = resolveBinary(MkvTool.MKVEXTRACT)
                require(binary.exists()) { "mkvextract binary missing" }
                if (outFile.exists()) outFile.delete()
                val pb = ProcessBuilder(
                    binary.absolutePath,
                    filePath,
                    "chapters",
                    outFile.absolutePath
                ).apply {
                    configureEnv(this)
                    redirectErrorStream(true)
                }
                val proc = pb.start()
                val output = try {
                    val text = proc.inputStream.bufferedReader().use { it.readText() }
                    val code = proc.waitFor()
                    code to text
                } catch (ce: CancellationException) {
                    proc.destroyForcibly()
                    runCatching { proc.waitFor() }
                    throw ce
                } finally {
                    if (proc.isAlive) {
                        proc.destroyForcibly()
                        runCatching { proc.waitFor() }
                    }
                }
                if (output.first != 0 && (!outFile.exists() || outFile.length() == 0L)) {
                    error("mkvextract chapters failed (exit ${output.first}): ${output.second.trim().take(200)}")
                }
                if (outFile.exists() && outFile.length() > 0L) {
                    outFile.readText(Charsets.UTF_8)
                } else {
                    ""
                }
            }
        }

    /**
     * Extracts existing tags XML from a Matroska container so the Header Editor can
     * pre-populate global XML tag fields (TITLE, DIRECTOR, DATE_RELEASED, IMDB, SUMMARY).
     */
    suspend fun extractGlobalTagsXml(filePath: String, outFile: File): Result<String> =
        withContext(Dispatchers.IO) {
            runCatching {
                val binary = resolveBinary(MkvTool.MKVEXTRACT)
                require(binary.exists()) { "mkvextract binary missing" }
                outFile.parentFile?.mkdirs()
                if (outFile.exists()) outFile.delete()
                val pb = ProcessBuilder(
                    binary.absolutePath,
                    filePath,
                    "tags",
                    outFile.absolutePath
                ).apply {
                    configureEnv(this)
                    redirectErrorStream(true)
                }
                val proc = pb.start()
                val output = try {
                    val text = proc.inputStream.bufferedReader().use { it.readText() }
                    val code = proc.waitFor()
                    code to text
                } catch (ce: CancellationException) {
                    proc.destroyForcibly()
                    runCatching { proc.waitFor() }
                    throw ce
                } finally {
                    if (proc.isAlive) {
                        proc.destroyForcibly()
                        runCatching { proc.waitFor() }
                    }
                }
                if (output.first != 0 && (!outFile.exists() || outFile.length() == 0L)) {
                    error("mkvextract tags failed (exit ${output.first}): ${output.second.trim().take(200)}")
                }
                if (outFile.exists() && outFile.length() > 0L) {
                    outFile.readText(Charsets.UTF_8)
                } else {
                    ""
                }
            }
        }

    suspend fun extractAttachmentToFile(filePath: String, attachmentId: Int, outFile: File): Result<File> =
        withContext(Dispatchers.IO) {
            runCatching {
                val binary = resolveBinary(MkvTool.MKVEXTRACT)
                require(binary.exists()) { "mkvextract binary missing" }
                outFile.parentFile?.mkdirs()
                if (outFile.exists()) outFile.delete()
                val pb = ProcessBuilder(
                    binary.absolutePath,
                    filePath,
                    "attachments",
                    "$attachmentId:${outFile.absolutePath}"
                ).apply {
                    configureEnv(this)
                    redirectErrorStream(true)
                }
                val proc = pb.start()
                val output = try {
                    val text = proc.inputStream.bufferedReader().use { it.readText() }
                    val code = proc.waitFor()
                    code to text
                } catch (ce: CancellationException) {
                    proc.destroyForcibly()
                    runCatching { proc.waitFor() }
                    throw ce
                } finally {
                    if (proc.isAlive) {
                        proc.destroyForcibly()
                        runCatching { proc.waitFor() }
                    }
                }
                require(output.first == 0 && outFile.exists() && outFile.length() > 0L) {
                    "Attachment extraction failed (exit ${output.first}): ${output.second.trim().take(160)}"
                }
                outFile
            }
        }

    /**
     * Computes individual track byte sizes across ALL supported containers with zero disk writes:
     * 1. Matroska / WebM: streams mkvinfo --summary (-s) frame totals.
     * 2. ISO-BMFF (MP4 / M4V / MOV / M4A / 3GP): parses moov/trak/stsz & stz2 sample tables in O(ms).
     * 3. Any other container (MPEG-TS, M2TS, AVI, OGG, fragmented MP4, etc.): Android MediaExtractor.
     */
    suspend fun calculateTrackSizes(
        filePath: String,
        isMatroskaHint: Boolean = false
    ): Result<TrackSizeScanResult> =
        withContext(Dispatchers.IO) {
            runCatching {
                val inputFile = File(filePath)
                require(inputFile.exists() && inputFile.canRead()) {
                    "Cannot read file: ${inputFile.name}"
                }

                // 1. Matroska / WebM (magic bytes 0x1A 0x45 0xDF 0xA3 or hint)
                if (isMatroskaHint || hasEbmlMagic(inputFile)) {
                    val mkvResult = scanMatroskaTrackSizes(filePath)
                    val fileLen = inputFile.length()
                    val mkvSum = mkvResult.byTrackNumber.values.sumOf { it.coerceAtLeast(0L) }
                    val plausible = fileLen <= 0L || mkvSum <= (fileLen * 105L) / 100L
                    if (mkvResult.byTrackNumber.isNotEmpty() && plausible) {
                        return@runCatching mkvResult
                    }
                }

                // 2. ISO-BMFF (MP4 / MOV / M4V / M4A / 3GP) — instant exact stsz/stz2 reader
                if (hasIsoBmffSignature(inputFile)) {
                    val mp4Result = scanIsoBmffTrackSizes(inputFile)
                    if (mp4Result.byTrackNumber.isNotEmpty() || mp4Result.byOrder.any { it > 0L }) {
                        return@runCatching mp4Result
                    }
                }

                // 3. Universal Android MediaExtractor fallback (TS, M2TS, AVI, OGG, fMP4, etc.)
                val mediaResult = scanWithMediaExtractor(filePath)
                if (mediaResult.byOrder.any { it > 0L }) {
                    return@runCatching mediaResult
                }

                TrackSizeScanResult()
            }
        }

    private fun hasEbmlMagic(file: File): Boolean = runCatching {
        val hdr = ByteArray(4)
        val n = file.inputStream().use { it.read(hdr) }
        if (n < 4) return@runCatching false
        (hdr[0].toInt() and 0xFF) == 0x1A &&
            (hdr[1].toInt() and 0xFF) == 0x45 &&
            (hdr[2].toInt() and 0xFF) == 0xDF &&
            (hdr[3].toInt() and 0xFF) == 0xA3
    }.getOrDefault(false)

    private fun hasIsoBmffSignature(file: File): Boolean = runCatching {
        val hdr = ByteArray(12)
        val n = file.inputStream().use { it.read(hdr) }
        if (n < 8) return@runCatching false
        val boxType = String(hdr, 4, 4, Charsets.US_ASCII)
        boxType == "ftyp" || boxType == "moov" || boxType == "mdat" || boxType == "wide" || boxType == "free"
    }.getOrDefault(false)

    private suspend fun scanMatroskaTrackSizes(filePath: String): TrackSizeScanResult {
        val binary = resolveBinary(MkvTool.MKVINFO)
        if (!binary.exists()) return TrackSizeScanResult()
        val pb = ProcessBuilder(binary.absolutePath, "-s", filePath).apply {
            configureEnv(this)
            redirectErrorStream(true)
        }
        val proc = pb.start()
        val totals = HashMap<Int, Long>()
        val frameRegex = Regex("""track\s+(\d+).*?size\s+(\d+)""", RegexOption.IGNORE_CASE)
        try {
            val ctx = currentCoroutineContext()
            BufferedReader(InputStreamReader(proc.inputStream)).use { reader ->
                while (true) {
                    ctx.ensureActive()
                    val line = reader.readLine() ?: break
                    if (!line.contains("frame", ignoreCase = true) || !line.contains("size", ignoreCase = true)) continue
                    val match = frameRegex.find(line) ?: continue
                    val trackNum = match.groupValues[1].toIntOrNull() ?: continue
                    val bytes = match.groupValues[2].toLongOrNull() ?: continue
                    if (bytes > 0L) {
                        totals[trackNum] = (totals[trackNum] ?: 0L) + bytes
                    }
                }
            }
            proc.waitFor()
        } finally {
            proc.destroyForcibly()
            runCatching { proc.waitFor() }
        }
        return TrackSizeScanResult(byTrackNumber = totals, isEstimated = false)
    }

    private fun readUInt32BE(buf: ByteArray, off: Int): Long {
        return ((buf[off].toLong() and 0xFFL) shl 24) or
            ((buf[off + 1].toLong() and 0xFFL) shl 16) or
            ((buf[off + 2].toLong() and 0xFFL) shl 8) or
            (buf[off + 3].toLong() and 0xFFL)
    }

    private fun readUInt64BE(buf: ByteArray, off: Int): Long {
        return (readUInt32BE(buf, off) shl 32) or readUInt32BE(buf, off + 4)
    }

    private fun scanIsoBmffTrackSizes(file: File): TrackSizeScanResult {
        val byTrackId = LinkedHashMap<Int, Long>()
        val byOrder = mutableListOf<Long>()
        val byType = linkedMapOf<String, MutableList<Long>>()

        runCatching {
            RandomAccessFile(file, "r").use { raf ->
                val fileLen = raf.length()
                val hdr = ByteArray(16)
                var pos = 0L
                while (pos + 8L <= fileLen) {
                    raf.seek(pos)
                    raf.readFully(hdr, 0, 8)
                    val size32 = readUInt32BE(hdr, 0)
                    val type = String(hdr, 4, 4, Charsets.US_ASCII)
                    var headerSize = 8L
                    val boxSize = when (size32) {
                        0L -> fileLen - pos
                        1L -> {
                            if (pos + 16L > fileLen) break
                            raf.readFully(hdr, 8, 8)
                            headerSize = 16L
                            readUInt64BE(hdr, 8)
                        }
                        else -> size32
                    }
                    if (boxSize < headerSize) break
                    val boxEnd = (pos + boxSize).coerceAtMost(fileLen)
                    if (type == "moov") {
                        parseMoovBox(raf, pos + headerSize, boxEnd, byTrackId, byOrder, byType)
                        break
                    }
                    pos = boxEnd
                }
            }
        }
        return TrackSizeScanResult(
            byTrackNumber = byTrackId,
            byOrder = byOrder,
            byTypeOrder = byType,
            isEstimated = false
        )
    }

    private fun parseMoovBox(
        raf: RandomAccessFile,
        start: Long,
        end: Long,
        byTrackId: MutableMap<Int, Long>,
        byOrder: MutableList<Long>,
        byType: MutableMap<String, MutableList<Long>>
    ) {
        val hdr = ByteArray(16)
        var pos = start
        while (pos + 8L <= end) {
            raf.seek(pos)
            raf.readFully(hdr, 0, 8)
            val size32 = readUInt32BE(hdr, 0)
            val type = String(hdr, 4, 4, Charsets.US_ASCII)
            var headerSize = 8L
            val boxSize = when (size32) {
                0L -> end - pos
                1L -> {
                    if (pos + 16L > end) break
                    raf.readFully(hdr, 8, 8)
                    headerSize = 16L
                    readUInt64BE(hdr, 8)
                }
                else -> size32
            }
            if (boxSize < headerSize) break
            val boxEnd = (pos + boxSize).coerceAtMost(end)
            if (type == "trak") {
                val (trackId, mediaType, bytes) = parseTrakBox(raf, pos + headerSize, boxEnd)
                if (bytes > 0L) {
                    if (trackId != null && trackId > 0) {
                        byTrackId[trackId] = bytes
                    }
                    byOrder.add(bytes)
                    if (mediaType != null) {
                        byType.getOrPut(mediaType) { mutableListOf() }.add(bytes)
                    }
                }
            }
            pos = boxEnd
        }
    }

    private fun parseTrakBox(
        raf: RandomAccessFile,
        start: Long,
        end: Long
    ): Triple<Int?, String?, Long> {
        var trackId: Int? = null
        var mediaType: String? = null
        var totalBytes = 0L

        fun walk(boxStart: Long, boxEnd: Long) {
            val hdr = ByteArray(16)
            var pos = boxStart
            while (pos + 8L <= boxEnd) {
                raf.seek(pos)
                raf.readFully(hdr, 0, 8)
                val size32 = readUInt32BE(hdr, 0)
                val type = String(hdr, 4, 4, Charsets.US_ASCII)
                var headerSize = 8L
                val boxSize = when (size32) {
                    0L -> boxEnd - pos
                    1L -> {
                        if (pos + 16L > boxEnd) break
                        raf.readFully(hdr, 8, 8)
                        headerSize = 16L
                        readUInt64BE(hdr, 8)
                    }
                    else -> size32
                }
                if (boxSize < headerSize) break
                val childEnd = (pos + boxSize).coerceAtMost(boxEnd)
                val contentStart = pos + headerSize
                when (type) {
                    "mdia", "minf", "stbl" -> walk(contentStart, childEnd)
                    "tkhd" -> {
                        val avail = (childEnd - contentStart).toInt()
                        if (avail >= 20) {
                            val buf = ByteArray(minOf(avail, 32))
                            raf.seek(contentStart)
                            raf.readFully(buf)
                            val version = buf[0].toInt() and 0xFF
                            val idOffset = if (version == 1) 20 else 12
                            if (buf.size >= idOffset + 4) {
                                trackId = readUInt32BE(buf, idOffset).toInt()
                            }
                        }
                    }
                    "hdlr" -> {
                        val avail = (childEnd - contentStart).toInt()
                        if (avail >= 12) {
                            val buf = ByteArray(12)
                            raf.seek(contentStart)
                            raf.readFully(buf)
                            val hdlr = String(buf, 8, 4, Charsets.US_ASCII)
                            mediaType = when (hdlr) {
                                "vide" -> "video"
                                "soun" -> "audio"
                                "subt", "sbtl", "text", "tx3g", "clcp" -> "subtitles"
                                else -> null
                            }
                        }
                    }
                    "stsz" -> {
                        val sz = parseStszBox(raf, contentStart, childEnd)
                        if (sz > 0L) totalBytes += sz
                    }
                    "stz2" -> {
                        val sz = parseStz2Box(raf, contentStart, childEnd)
                        if (sz > 0L) totalBytes += sz
                    }
                }
                pos = childEnd
            }
        }

        walk(start, end)
        return Triple(trackId, mediaType, totalBytes)
    }

    private fun parseStszBox(raf: RandomAccessFile, start: Long, end: Long): Long {
        if (end - start < 12L) return 0L
        val hdr = ByteArray(12)
        raf.seek(start)
        raf.readFully(hdr)
        val uniformSize = readUInt32BE(hdr, 4)
        val sampleCount = readUInt32BE(hdr, 8)
        if (sampleCount <= 0L) return 0L
        if (uniformSize > 0L) {
            return if (sampleCount > Long.MAX_VALUE / uniformSize) 0L else uniformSize * sampleCount
        }

        val maxEntries = (end - (start + 12L)) / 4L
        var remaining = minOf(sampleCount, maxEntries)
        var sum = 0L
        val chunk = ByteArray(64 * 1024)
        while (remaining > 0L) {
            val toReadEntries = minOf(remaining, (chunk.size / 4).toLong()).toInt()
            val toReadBytes = toReadEntries * 4
            raf.readFully(chunk, 0, toReadBytes)
            var i = 0
            while (i < toReadBytes) {
                sum += readUInt32BE(chunk, i)
                i += 4
            }
            remaining -= toReadEntries
        }
        return sum
    }

    private fun parseStz2Box(raf: RandomAccessFile, start: Long, end: Long): Long {
        if (end - start < 12L) return 0L
        val hdr = ByteArray(12)
        raf.seek(start)
        raf.readFully(hdr)
        val fieldSize = hdr[7].toInt() and 0xFF
        val sampleCount = readUInt32BE(hdr, 8)
        if (sampleCount <= 0L) return 0L
        var sum = 0L
        val dataBytes = (end - (start + 12L)).coerceAtLeast(0L)
        val chunk = ByteArray(64 * 1024)
        when (fieldSize) {
            8 -> {
                var remaining = minOf(sampleCount, dataBytes)
                while (remaining > 0L) {
                    val n = minOf(remaining, chunk.size.toLong()).toInt()
                    raf.readFully(chunk, 0, n)
                    for (i in 0 until n) sum += (chunk[i].toLong() and 0xFFL)
                    remaining -= n
                }
            }
            16 -> {
                var remaining = minOf(sampleCount, dataBytes / 2L)
                while (remaining > 0L) {
                    val entries = minOf(remaining, (chunk.size / 2).toLong()).toInt()
                    val bytesToRead = entries * 2
                    raf.readFully(chunk, 0, bytesToRead)
                    var i = 0
                    while (i < bytesToRead) {
                        sum += ((chunk[i].toLong() and 0xFFL) shl 8) or (chunk[i + 1].toLong() and 0xFFL)
                        i += 2
                    }
                    remaining -= entries
                }
            }
            4 -> {
                var remaining = minOf(sampleCount, dataBytes * 2L)
                while (remaining > 0L) {
                    val bytesToRead = minOf((remaining + 1L) / 2L, chunk.size.toLong()).toInt()
                    raf.readFully(chunk, 0, bytesToRead)
                    for (i in 0 until bytesToRead) {
                        val b = chunk[i].toInt() and 0xFF
                        sum += (b ushr 4).toLong()
                        remaining--
                        if (remaining > 0L) {
                            sum += (b and 0x0F).toLong()
                            remaining--
                        }
                    }
                }
            }
        }
        return sum
    }

    private suspend fun scanWithMediaExtractor(filePath: String): TrackSizeScanResult {
        val extractor = MediaExtractor()
        return try {
            val ctx = currentCoroutineContext()
            extractor.setDataSource(filePath)
            val count = extractor.trackCount
            if (count <= 0) return TrackSizeScanResult()

            val types = Array(count) { i ->
                val mime = runCatching {
                    extractor.getTrackFormat(i).getString(MediaFormat.KEY_MIME).orEmpty()
                }.getOrDefault("")
                when {
                    mime.startsWith("video/") -> "video"
                    mime.startsWith("audio/") -> "audio"
                    else -> "subtitles"
                }
            }

            // Pass A: exact packet-size sum via MediaExtractor.sampleSize (Android 9+ / API 28+)
            val exactTotals = LongArray(count)
            var gotExact = false
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                for (i in 0 until count) {
                    runCatching { extractor.selectTrack(i) }
                }
                var iter = 0
                while (true) {
                    if ((++iter and 0x3FF) == 0) ctx.ensureActive()
                    val idx = extractor.sampleTrackIndex
                    if (idx < 0) break
                    val sz = extractor.sampleSize
                    if (sz > 0L && idx in exactTotals.indices) {
                        exactTotals[idx] += sz
                        gotExact = true
                    }
                    if (!extractor.advance()) break
                }
            }

            if (gotExact) {
                val byType = linkedMapOf<String, MutableList<Long>>()
                for (i in 0 until count) {
                    byType.getOrPut(types[i]) { mutableListOf() }.add(exactTotals[i])
                }
                return TrackSizeScanResult(
                    byOrder = exactTotals.toList(),
                    byTypeOrder = byType,
                    isEstimated = false
                )
            }

            // Pass B: instant bitrate × duration fallback for API 26-27 or streams without sampleSize
            val estTotals = LongArray(count)
            for (i in 0 until count) {
                val fmt = runCatching { extractor.getTrackFormat(i) }.getOrNull() ?: continue
                val bitrate = if (fmt.containsKey(MediaFormat.KEY_BIT_RATE)) {
                    runCatching { fmt.getInteger(MediaFormat.KEY_BIT_RATE).toLong() }.getOrDefault(0L)
                } else 0L
                val durUs = if (fmt.containsKey(MediaFormat.KEY_DURATION)) {
                    runCatching { fmt.getLong(MediaFormat.KEY_DURATION) }.getOrDefault(0L)
                } else 0L
                if (bitrate > 0L && durUs > 0L) {
                    estTotals[i] = (bitrate * durUs) / 8_000_000L
                }
            }
            val byType = linkedMapOf<String, MutableList<Long>>()
            for (i in 0 until count) {
                byType.getOrPut(types[i]) { mutableListOf() }.add(estTotals[i])
            }
            TrackSizeScanResult(
                byOrder = estTotals.toList(),
                byTypeOrder = byType,
                isEstimated = true
            )
        } catch (ce: CancellationException) {
            throw ce
        } catch (_: Throwable) {
            TrackSizeScanResult()
        } finally {
            runCatching { extractor.release() }
        }
    }

    fun execute(
        jobId: String,
        tool: MkvTool,
        arguments: List<String>
    ): Flow<ExecutionEvent> = callbackFlow {
        val binary = resolveBinary(tool)
        if (!binary.exists()) {
            trySend(ExecutionEvent.Failed("Missing native binary: ${binary.absolutePath}"))
            close()
            return@callbackFlow
        }

        val fullCommand = listOf(binary.absolutePath) + arguments
        val pb = ProcessBuilder(fullCommand).apply {
            configureEnv(this)
            redirectErrorStream(true)
        }

        var process: Process? = null
        try {
            process = pb.start()
            activeProcesses[jobId] = process

            val progressRegex = Regex("""Progress:\s*(\d+)%""")
            var lastReportedPct = -1
            val ctx = currentCoroutineContext()
            BufferedReader(InputStreamReader(process.inputStream)).use { reader ->
                while (true) {
                    ctx.ensureActive()
                    val raw = reader.readLine() ?: break
                    val text = raw.trim()
                    if (text.isEmpty()) continue
                    val match = progressRegex.find(text)
                    if (match != null) {
                        val pct = match.groupValues[1].toIntOrNull()?.coerceIn(0, 100) ?: 0
                        if (pct != lastReportedPct) {
                            lastReportedPct = pct
                            trySend(ExecutionEvent.Progress(pct))
                        }
                    } else {
                        trySend(ExecutionEvent.LogLine(text))
                    }
                }
            }

            val exitCode = process.waitFor()
            activeProcesses.remove(jobId)
            trySend(ExecutionEvent.Completed(exitCode))
        } catch (ce: CancellationException) {
            cancel(jobId)
            throw ce
        } catch (t: Throwable) {
            cancel(jobId)
            trySend(ExecutionEvent.Failed(t.message ?: "Process interrupted"))
        } finally {
            activeProcesses.remove(jobId)
            process?.let { p ->
                if (p.isAlive) {
                    p.destroyForcibly()
                    runCatching { p.waitFor() }
                }
            }
            close()
        }

        awaitClose {
            cancel(jobId)
        }
    }.flowOn(Dispatchers.IO)

    fun cancel(jobId: String) {
        activeProcesses.remove(jobId)?.let { proc ->
            proc.destroyForcibly()
            runCatching { proc.waitFor() }
        }
    }
}
