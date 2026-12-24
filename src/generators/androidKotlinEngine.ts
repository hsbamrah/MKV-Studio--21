import { AndroidPackageConfig, GeneratedFile } from '../types/mkv';

export function generateAndroidKotlinEngine(config: AndroidPackageConfig): GeneratedFile[] {
  const pkg = config.applicationId;
  const pkgPath = pkg.replace(/\./g, '/');
  const base = `app/src/main/java/${pkgPath}`;

  const mkvModelsKt = `package ${pkg}.data.model

import androidx.compose.runtime.Immutable
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonPrimitive

@Serializable
data class MkvIdentifyResponse(
    val container: MkvContainerInfo = MkvContainerInfo(),
    @SerialName("file_name") val fileName: String = "",
    val tracks: List<MkvTrackJson> = emptyList(),
    val attachments: List<MkvAttachmentJson> = emptyList(),
    val chapters: List<MkvChapterSummary> = emptyList(),
    @SerialName("global_tags") val globalTags: List<MkvTagSummary> = emptyList(),
    val errors: List<String> = emptyList(),
    val warnings: List<String> = emptyList()
)

@Serializable
data class MkvContainerInfo(
    val recognized: Boolean = false,
    val supported: Boolean = false,
    val type: String = "Matroska",
    val properties: MkvContainerProperties = MkvContainerProperties()
)

@Serializable
data class MkvContainerProperties(
    val title: String? = null,
    val duration: Double? = null,
    @SerialName("date_utc") val dateUtc: String? = null,
    @SerialName("muxing_application") val muxingApplication: String? = null,
    @SerialName("writing_application") val writingApplication: String? = null,
    @SerialName("segment_uid") val segmentUid: String? = null,
    @SerialName("prev_segment_uid") val prevSegmentUid: String? = null,
    @SerialName("next_segment_uid") val nextSegmentUid: String? = null
)

@Serializable
data class MkvTrackJson(
    val id: Int = 0,
    val type: String = "video", // "video", "audio", "subtitles"
    val codec: String = "",
    val properties: MkvTrackProperties = MkvTrackProperties()
)

@Serializable
data class MkvTrackProperties(
    val number: Int? = null,
    @SerialName("codec_id") val codecId: String = "",
    @SerialName("track_name") val trackName: String? = null,
    val language: String = "und",
    @SerialName("language_ietf") val languageIetf: String? = null,
    @SerialName("default_track") val defaultTrack: Boolean = false,
    @SerialName("forced_track") val forcedTrack: Boolean = false,
    @SerialName("enabled_track") val enabledTrack: Boolean = true,
    @SerialName("flag_commentary") val flagCommentary: Boolean = false,
    @SerialName("flag_hearing_impaired") val flagHearingImpaired: Boolean = false,
    @SerialName("flag_original") val flagOriginal: Boolean = false,
    @SerialName("flag_visual_impaired") val flagVisualImpaired: Boolean = false,
    @SerialName("flag_text_descriptions") val flagTextDescriptions: Boolean = false,
    @SerialName("pixel_dimensions") val pixelDimensions: String? = null,
    @SerialName("display_dimensions") val displayDimensions: String? = null,
    @SerialName("default_duration") val defaultDuration: Long? = null,
    @SerialName("stereo_mode") val stereoMode: Int? = null,
    @SerialName("audio_channels") val audioChannels: Int? = null,
    @SerialName("audio_sampling_frequency") val audioSamplingFrequency: Double? = null,
    @SerialName("tag_number_of_bytes") val tagNumberOfBytes: JsonPrimitive? = null,
    @SerialName("tag_bps") val tagBps: JsonPrimitive? = null,
    @SerialName("tag_duration") val tagDuration: JsonPrimitive? = null,
    // Matroska UIDs are unsigned 64-bit integers and can exceed signed Long.MAX_VALUE
    val uid: JsonPrimitive? = null
)

@Serializable
data class MkvAttachmentJson(
    val id: Int = 0,
    @SerialName("file_name") val fileName: String = "",
    @SerialName("content_type") val contentType: String = "application/octet-stream",
    val description: String = "",
    val size: Long = 0L
)

@Serializable
data class MkvChapterSummary(
    @SerialName("num_entries") val numEntries: Int = 0
)

@Serializable
data class MkvTagSummary(
    @SerialName("num_entries") val numEntries: Int = 0
)

data class IdentifyResult(
    val parsed: MkvIdentifyResponse,
    val rawJson: String
)

@Immutable
data class EditableTrack(
    val id: Int,
    val sourceTrackId: Int = id,
    val trackNumber: Int = id + 1,
    val sourcePath: String,
    val sourceLabel: String,
    val isExternal: Boolean = false,
    val type: String, // "video", "audio", "subtitles"
    val codec: String,
    val codecId: String,
    val name: String,
    val language: String,
    val languageIetf: String = "",
    val selectedForMux: Boolean = true,
    val defaultTrack: Boolean = false,
    val forcedTrack: Boolean = false,
    val trackEnabledFlag: Boolean = true,
    val commentaryFlag: Boolean = false,
    val hearingImpairedFlag: Boolean = false,
    val originalFlag: Boolean = false,
    val visualImpairedFlag: Boolean = false,
    val textDescriptionsFlag: Boolean = false,
    val delayMs: Int = 0,
    val stretchFactor: String = "",
    val compression: String = "default",
    val pixelDimensions: String? = null,
    val displayDimensions: String? = null,
    val defaultDuration: String = "",
    val stereoMode: Int? = null,
    val cropLeft: Int = 0,
    val cropTop: Int = 0,
    val cropRight: Int = 0,
    val cropBottom: Int = 0,
    val colourMatrix: Int? = null,
    val colourRange: Int? = null,
    val colourTransfer: Int? = null,
    val colourPrimaries: Int? = null,
    val maxCll: Int? = null,
    val maxFall: Int? = null,
    val maxLuminance: String = "",
    val minLuminance: String = "",
    val audioChannels: Int? = null,
    val audioSamplingFrequency: Int? = null,
    val reduceToCore: Boolean = false,
    val aacIsSbr: Boolean = false,
    val subCharset: String = "",
    val sizeBytes: Long? = null,
    val isSizeEstimated: Boolean = false,
    val isCalculatingSize: Boolean = false
)

@Immutable
data class EditableAttachment(
    val id: Int,
    val fileName: String,
    val contentType: String,
    val description: String,
    val sizeBytes: Long,
    val localPath: String? = null,
    val enabled: Boolean = true,
    val isExternal: Boolean = false
)

enum class PropEditAttachmentOpType { ADD, REPLACE, UPDATE }

@Immutable
data class PropEditAttachmentOp(
    val opId: String,
    val type: PropEditAttachmentOpType,
    val targetAttachmentId: Int? = null,
    val fileName: String,
    val mimeType: String = "application/octet-stream",
    val description: String = "",
    val localPath: String? = null,
    val sizeBytes: Long = 0L
)

enum class TrackStatsAction(val label: String) {
    NONE("No Change"),
    ADD("Update Stats"),
    DELETE("Clear Stats")
}

@Immutable
data class GlobalTagFields(
    val title: String = "",
    val director: String = "",
    val dateReleased: String = "",
    val imdb: String = "",
    val summary: String = ""
) {
    fun hasAnyContent(): Boolean =
        title.isNotBlank() || director.isNotBlank() || dateReleased.isNotBlank() ||
            imdb.isNotBlank() || summary.isNotBlank()
}

@Immutable
data class AdvancedMkvSettings(
    val trimClipEnabled: Boolean = false,
    val audioAdvancedEnabled: Boolean = false,
    val videoGeometryHdrEnabled: Boolean = false,
    val matroskaV4FlagsEnabled: Boolean = false,
    val subWebmSanitizerEnabled: Boolean = false,
    val proCliModeEnabled: Boolean = false,
    val healthAuditAndChapterToolsEnabled: Boolean = false
) {
    fun enabledCount(): Int = listOf(
        trimClipEnabled,
        audioAdvancedEnabled,
        videoGeometryHdrEnabled,
        matroskaV4FlagsEnabled,
        subWebmSanitizerEnabled,
        proCliModeEnabled,
        healthAuditAndChapterToolsEnabled
    ).count { it }
}

@Immutable
data class EditableChapter(
    val uid: Long,
    val startTime: String,
    val endTime: String,
    val title: String,
    val language: String = "eng",
    val hidden: Boolean = false,
    val enabled: Boolean = true
)

@Immutable
data class AppendedFile(
    val id: String,
    val path: String,
    val displayName: String,
    val sizeBytes: Long
)

enum class SplitMode(val flag: String, val label: String) {
    NONE("", "None"),
    SIZE("size", "Size"),
    DURATION("duration", "Duration"),
    TIMESTAMPS("timestamps", "Timestamps"),
    CHAPTERS("chapters", "Chapters"),
    PARTS("parts", "Trim Parts")
}

@Immutable
data class SplitConfig(
    val mode: SplitMode = SplitMode.NONE,
    val value: String = "4000M",
    val maxFiles: Int = 0,
    val linkFiles: Boolean = false
)

enum class MkvTool(val binaryName: String, val displayName: String) {
    MKVMERGE("libmkvmerge.so", "mkvmerge"),
    MKVEXTRACT("libmkvextract.so", "mkvextract"),
    MKVPROPEDIT("libmkvpropedit.so", "mkvpropedit"),
    MKVINFO("libmkvinfo.so", "mkvinfo")
}

enum class JobStatus { QUEUED, RUNNING, COMPLETED, FAILED, CANCELLED }

enum class JobSaveStatus { NOT_SAVED, SAVING, SAVED, FAILED }

enum class AppThemeMode(val label: String) {
    SYSTEM("System"),
    DARK("Dark"),
    OLED("OLED"),
    LIGHT("Light")
}

enum class AppAccentPalette(val label: String) {
    DYNAMIC("Dynamic"),
    COBALT("Cobalt"),
    EMERALD("Emerald"),
    CRIMSON("Crimson"),
    AMETHYST("Amethyst")
}

enum class AppContrastLevel(val label: String) {
    SYSTEM("System"),
    STANDARD("Standard"),
    MEDIUM("Medium"),
    HIGH("High")
}

@Immutable
@Serializable
data class RecentFileEntry(
    val uriString: String,
    val displayName: String,
    val sizeBytes: Long,
    val containerType: String = "Matroska"
)

@Immutable
data class TrackHeaderSnapshot(
    val name: String,
    val language: String,
    val languageIetf: String = "",
    val defaultTrack: Boolean,
    val forcedTrack: Boolean,
    val trackEnabledFlag: Boolean = true,
    val commentaryFlag: Boolean,
    val hearingImpairedFlag: Boolean,
    val originalFlag: Boolean = false,
    val visualImpairedFlag: Boolean = false,
    val textDescriptionsFlag: Boolean = false,
    val displayDimensions: String? = null,
    val stereoMode: Int? = null,
    val cropLeft: Int = 0,
    val cropTop: Int = 0,
    val cropRight: Int = 0,
    val cropBottom: Int = 0,
    val colourMatrix: Int? = null,
    val colourRange: Int? = null,
    val colourTransfer: Int? = null,
    val colourPrimaries: Int? = null,
    val maxCll: Int? = null,
    val maxFall: Int? = null,
    val maxLuminance: String = "",
    val minLuminance: String = ""
)

@Immutable
data class MkvJobRecord(
    val id: String,
    val title: String,
    val tool: MkvTool,
    val commandPreview: String,
    val status: JobStatus,
    val progress: Int = 0,
    val logs: List<String> = emptyList(),
    val outputPath: String? = null,
    val overwriteOriginal: Boolean = false,
    val saveStatus: JobSaveStatus = JobSaveStatus.NOT_SAVED,
    val saveProgress: Int = 0,
    val saveEtaSeconds: Long? = null,
    val saveStageLabel: String = "",
    val saveIndeterminate: Boolean = false,
    val savedCount: Int = 0,
    val startedAtMs: Long = 0L,
    val durationMs: Long? = null,
    val inputSizeBytes: Long = 0L,
    val outputSizeBytes: Long = 0L
)
`;

  const mkvBinaryRunnerKt = `package ${pkg}.core.engine

import android.content.Context
import android.media.MediaExtractor
import android.media.MediaFormat
import android.os.Build
import ${pkg}.data.model.IdentifyResult
import ${pkg}.data.model.MkvIdentifyResponse
import ${pkg}.data.model.MkvTool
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
                    "mkvmerge binary missing in \${nativeLibDir.absolutePath}"
                }
                val inputFile = File(filePath)
                require(inputFile.exists() && inputFile.canRead()) {
                    "Cannot read input file: \${inputFile.name}"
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
                    error("mkvmerge -J failed (exit $code): \${detail.ifBlank { "No JSON returned" }}")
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
                    error("mkvextract chapters failed (exit \${output.first}): \${output.second.trim().take(200)}")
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
                    error("mkvextract tags failed (exit \${output.first}): \${output.second.trim().take(200)}")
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
                    "$attachmentId:\${outFile.absolutePath}"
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
                    "Attachment extraction failed (exit \${output.first}): \${output.second.trim().take(160)}"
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
                    "Cannot read file: \${inputFile.name}"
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
        val frameRegex = Regex("""track\\s+(\\d+).*?size\\s+(\\d+)""", RegexOption.IGNORE_CASE)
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
            trySend(ExecutionEvent.Failed("Missing native binary: \${binary.absolutePath}"))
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

            val progressRegex = Regex("""Progress:\\s*(\\d+)%""")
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
`;

  const mkvCommandBuilderKt = `package ${pkg}.core.engine

import ${pkg}.data.model.AppendedFile
import ${pkg}.data.model.EditableAttachment
import ${pkg}.data.model.EditableChapter
import ${pkg}.data.model.EditableTrack
import ${pkg}.data.model.GlobalTagFields
import ${pkg}.data.model.PropEditAttachmentOp
import ${pkg}.data.model.PropEditAttachmentOpType
import ${pkg}.data.model.SplitConfig
import ${pkg}.data.model.SplitMode
import ${pkg}.data.model.TrackHeaderSnapshot
import ${pkg}.data.model.TrackStatsAction

object MkvCommandBuilder {

    private val AUDIO_EXTENSIONS = setOf(
        "eac3", "ec3", "ddp", "eb3", "ac3", "dts", "dtshd", "dtsma",
        "thd", "truehd", "mlp", "flac", "opus", "aac", "m4a", "mp3",
        "mp2", "wav", "w64", "ogg", "oga", "mka", "alac", "aiff", "pcm"
    )

    private val SUBTITLE_EXTENSIONS = setOf(
        "srt", "ass", "ssa", "vtt", "sup", "sub", "idx", "mks", "pgs", "usf", "ttml"
    )

    private val VIDEO_EXTENSIONS = setOf(
        "mkv", "mp4", "m4v", "webm", "hevc", "h265", "265", "h264",
        "264", "avc", "ivf", "av1", "vp9", "mov", "avi", "ts", "m2ts", "mpg", "mpeg"
    )

    private val ISO_DATE_REGEX = Regex("""^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(Z|[+-]\\d{2}:\\d{2})$""")
    private val DISPLAY_DIMS_REGEX = Regex("""^\\d+x\\d+$""")

    /**
     * Resolves a track's canonical Matroska type ("video", "audio", "subtitles").
     * Guarantees raw audio streams like .eac3 / .ec3 / .ddp / .ac3 / .dts / .thd
     * are ALWAYS classified as "audio" and never misclassified as subtitles.
     */
    fun normalizeTrackType(
        probedType: String?,
        codec: String?,
        codecId: String?,
        extension: String,
        preferredType: String?
    ): String {
        val ext = extension.trim().lowercase()
        val cId = codecId.orEmpty().trim().uppercase()
        val cName = codec.orEmpty().trim().uppercase()

        // 1. Unmistakable codec ID / codec name detection
        if (cId.startsWith("A_") ||
            cName.contains("E-AC-3") || cName.contains("EAC3") || cName.contains("AC-3") ||
            cName.contains("TRUEHD") || cName.contains("DTS") || cName.contains("FLAC") ||
            cName.contains("OPUS") || cName.contains("AAC") || cName.contains("VORBIS") ||
            cName.contains("MP3") || cName.contains("PCM") || cName.contains("ALAC")
        ) {
            return "audio"
        }
        if (cId.startsWith("S_") ||
            cName.contains("SUBRIP") || cName.contains("SRT") || cName.contains("SUBSTATION") ||
            cName.contains("ASS") || cName.contains("PGS") || cName.contains("VOBSUB") ||
            cName.contains("WEBVTT") || cName.contains("SUBTITLE")
        ) {
            return "subtitles"
        }
        if (cId.startsWith("V_") ||
            cName.contains("HEVC") || cName.contains("H.265") || cName.contains("AVC") ||
            cName.contains("H.264") || cName.contains("AV1") || cName.contains("VP9") ||
            cName.contains("VP8") || cName.contains("MPEG-2")
        ) {
            return "video"
        }

        // 2. Real mkvmerge -J type
        val probed = probedType?.trim()?.lowercase()
        if (probed == "audio" || probed == "video" || probed == "subtitles") {
            return probed
        }

        // 3. File extension (checked BEFORE preferredType so .eac3 never becomes subtitles)
        if (ext in AUDIO_EXTENSIONS) return "audio"
        if (ext in SUBTITLE_EXTENSIONS) return "subtitles"
        if (ext in VIDEO_EXTENSIONS) return "video"

        // 4. Fallback to button hint
        return when (preferredType?.trim()?.lowercase()) {
            "audio" -> "audio"
            "subtitles" -> "subtitles"
            else -> "video"
        }
    }

    fun inferCodecLabel(extension: String): Pair<String, String> = when (extension.trim().lowercase()) {
        "eac3", "ec3", "ddp", "eb3" -> "E-AC-3" to "A_EAC3"
        "ac3" -> "AC-3" to "A_AC3"
        "thd", "truehd", "mlp" -> "TrueHD" to "A_TRUEHD"
        "dts", "dtshd", "dtsma" -> "DTS" to "A_DTS"
        "flac" -> "FLAC" to "A_FLAC"
        "opus" -> "Opus" to "A_OPUS"
        "aac", "m4a" -> "AAC" to "A_AAC"
        "mp3" -> "MP3" to "A_MPEG/L3"
        "ogg", "oga" -> "Vorbis" to "A_VORBIS"
        "wav", "w64", "pcm" -> "PCM" to "A_PCM/INT/LIT"
        "srt" -> "SubRip / SRT" to "S_TEXT/UTF8"
        "ass" -> "SubStationAlpha / ASS" to "S_TEXT/ASS"
        "ssa" -> "SubStationAlpha / SSA" to "S_TEXT/SSA"
        "vtt" -> "WebVTT" to "S_TEXT/WEBVTT"
        "sup", "pgs" -> "HDMV PGS" to "S_HDMV/PGS"
        "sub", "idx" -> "VobSub" to "S_VOBSUB"
        "hevc", "h265", "265" -> "HEVC / H.265" to "V_MPEGH/ISO/HEVC"
        "h264", "264", "avc" -> "AVC / H.264" to "V_MPEG4/ISO/AVC"
        "av1", "ivf" -> "AV1" to "V_AV1"
        else -> extension.uppercase().ifBlank { "MEDIA" } to extension.uppercase()
    }

    fun codecToExtension(codecId: String, codecName: String = ""): String {
        val c = "$codecId $codecName".uppercase()
        return when {
            c.contains("HEVC") || c.contains("H.265") -> "hevc"
            c.contains("AVC") || c.contains("H.264") -> "h264"
            c.contains("AV1") || c.contains("VP9") || c.contains("VP8") -> "ivf"
            c.contains("MPEG2") || c.contains("MPEG-2") -> "mpg"
            c.contains("VFW") -> "avi"
            c.contains("TRUEHD") -> "thd"
            c.contains("EAC3") || c.contains("E-AC-3") -> "eac3"
            c.contains("AC3") || c.contains("AC-3") -> "ac3"
            c.contains("DTS") -> "dts"
            c.contains("FLAC") -> "flac"
            c.contains("OPUS") -> "opus"
            c.contains("AAC") -> "aac"
            c.contains("VORBIS") -> "ogg"
            c.contains("MPEG/L3") || c.contains("MP3") -> "mp3"
            c.contains("PCM") -> "wav"
            c.contains("ALAC") -> "caf"
            c.contains("S_TEXT/UTF8") || c.contains("SUBRIP") -> "srt"
            c.contains("S_TEXT/ASS") -> "ass"
            c.contains("S_TEXT/SSA") -> "ssa"
            c.contains("S_TEXT/WEBVTT") || c.contains("WEBVTT") -> "vtt"
            c.contains("S_HDMV/PGS") || c.contains("PGS") -> "sup"
            c.contains("S_VOBSUB") || c.contains("VOBSUB") -> "sub"
            c.contains("S_DVBSUB") -> "dvbsub"
            else -> "bin"
        }
    }

    /**
     * Sanitizes an ISO-8601 UTC date for mkvpropedit (strips fractional seconds
     * because mkvpropedit strictly requires YYYY-mm-ddTHH:MM:SS(Z|±HH:MM)).
     */
    fun sanitizeIsoDate(raw: String?): String? {
        val trimmed = raw?.trim().orEmpty()
        if (trimmed.isEmpty()) return null
        val noFrac = trimmed.replace(Regex("""\\.\\d+"""), "")
        return if (ISO_DATE_REGEX.matches(noFrac)) noFrac else null
    }

    private val HEX_UID_REGEX = Regex("""^(?:0x)?[0-9a-fA-F]{32}$""")

    fun sanitizeHexUid(raw: String?): String? {
        val cleaned = raw?.trim()?.replace(" ", "")?.replace("-", "") ?: return null
        if (cleaned.isEmpty()) return null
        if (!HEX_UID_REGEX.matches(cleaned)) return null
        return if (cleaned.startsWith("0x", ignoreCase = true)) cleaned else "0x$cleaned"
    }

    fun shellQuoteArg(arg: String): String {
        if (arg.isEmpty()) return "\\\"\\\""
        if (arg.none { it.isWhitespace() || it == '"' || it == '\\'' || it == '\\\\' }) return arg
        val escaped = arg.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"")
        return "\\"$escaped\\""
    }

    fun tokenizeCliArgs(raw: String): List<String> {
        val out = mutableListOf<String>()
        val cur = StringBuilder()
        var inSingle = false
        var inDouble = false
        var i = 0
        while (i < raw.length) {
            val c = raw[i]
            when {
                c == '\\\\' && !inSingle && i + 1 < raw.length -> {
                    i++
                    cur.append(raw[i])
                }
                c == '\\'' && !inDouble -> inSingle = !inSingle
                c == '"' && !inSingle -> inDouble = !inDouble
                c.isWhitespace() && !inSingle && !inDouble -> {
                    if (cur.isNotEmpty()) {
                        out += cur.toString()
                        cur.clear()
                    }
                }
                else -> cur.append(c)
            }
            i++
        }
        if (cur.isNotEmpty()) out += cur.toString()
        return out
    }

    fun buildMuxArgs(
        outputPath: String,
        primaryFilePath: String?,
        segmentTitle: String,
        tracks: List<EditableTrack>,
        attachments: List<EditableAttachment>,
        chaptersXmlPath: String?,
        stripExistingChapters: Boolean,
        splitConfig: SplitConfig,
        appendedFiles: List<AppendedFile> = emptyList(),
        webmMode: Boolean = false,
        stripGlobalTags: Boolean = false,
        stripTrackTags: Boolean = false,
        generateChaptersOnAppend: Boolean = false,
        extraCliArgs: String = ""
    ): List<String> {
        val args = mutableListOf("-o", outputPath)

        if (webmMode) {
            args += "--webm"
        }
        if (segmentTitle.isNotBlank()) {
            args += listOf("--title", segmentTitle.trim())
        }
        if (stripGlobalTags) {
            args += "--no-global-tags"
        }

        val grouped = linkedMapOf<String, MutableList<EditableTrack>>()
        tracks.forEach { t ->
            grouped.getOrPut(t.sourcePath) { mutableListOf() }.add(t)
        }

        val existingAttachments = attachments.filterNot { it.isExternal }
        val fileIndexBySourcePath = linkedMapOf<String, Int>()
        var includedFileIdx = 0

        grouped.entries.forEach { (sourcePath, sourceTracks) ->
            val enabled = sourceTracks.filter { it.selectedForMux }
            if (enabled.isEmpty()) return@forEach

            val isPrimary = (primaryFilePath != null && sourcePath == primaryFilePath) || includedFileIdx == 0
            fileIndexBySourcePath[sourcePath] = includedFileIdx
            includedFileIdx++

            val videoIds = enabled.filter { it.type == "video" }.map { it.sourceTrackId }.distinct()
            val audioIds = enabled.filter { it.type == "audio" }.map { it.sourceTrackId }.distinct()
            val subIds = enabled.filter { it.type == "subtitles" }.map { it.sourceTrackId }.distinct()

            if (videoIds.isNotEmpty()) args += listOf("--video-tracks", videoIds.joinToString(","))
            else args += "--no-video"

            if (audioIds.isNotEmpty()) args += listOf("--audio-tracks", audioIds.joinToString(","))
            else args += "--no-audio"

            if (subIds.isNotEmpty()) args += listOf("--subtitle-tracks", subIds.joinToString(","))
            else args += "--no-subtitles"

            if (stripTrackTags) {
                args += "--no-track-tags"
            }

            // Input-file attachment & chapter options MUST precede the input file
            if (isPrimary) {
                if (existingAttachments.isNotEmpty()) {
                    val enabledExistingIds = existingAttachments.filter { it.enabled }.map { it.id }
                    if (enabledExistingIds.isEmpty()) {
                        args += "--no-attachments"
                    } else if (enabledExistingIds.size < existingAttachments.size) {
                        args += listOf("--attachments", enabledExistingIds.joinToString(","))
                    }
                }
                if (stripExistingChapters || !chaptersXmlPath.isNullOrBlank()) {
                    args += "--no-chapters"
                }
            }

            enabled.forEach { track ->
                val localId = track.sourceTrackId
                // mkvmerge sets both legacy ISO 639-2 and BCP 47 from a single --language tag
                val lang = track.languageIetf.trim().ifBlank { track.language.trim().ifBlank { "und" } }
                args += listOf("--language", "$localId:$lang")
                if (track.name.isNotBlank()) {
                    args += listOf("--track-name", "$localId:\${track.name.trim()}")
                }
                args += listOf("--default-track-flag", "$localId:\${if (track.defaultTrack) "yes" else "no"}")
                args += listOf("--forced-display-flag", "$localId:\${if (track.forcedTrack) "yes" else "no"}")
                args += listOf("--track-enabled-flag", "$localId:\${if (track.trackEnabledFlag) "yes" else "no"}")
                args += listOf("--commentary-flag", "$localId:\${if (track.commentaryFlag) "yes" else "no"}")
                args += listOf("--hearing-impaired-flag", "$localId:\${if (track.hearingImpairedFlag) "yes" else "no"}")
                if (track.originalFlag) {
                    args += listOf("--original-flag", "$localId:yes")
                }
                if (track.visualImpairedFlag) {
                    args += listOf("--visual-impaired-flag", "$localId:yes")
                }
                if (track.textDescriptionsFlag) {
                    args += listOf("--text-descriptions-flag", "$localId:yes")
                }

                val stretchClean = track.stretchFactor.trim()
                if (track.delayMs != 0 || stretchClean.isNotEmpty()) {
                    val stretchPart = if (stretchClean.isNotEmpty()) ",$stretchClean" else ""
                    args += listOf("--sync", "$localId:\${track.delayMs}$stretchPart")
                }

                if (track.compression == "none" || track.compression == "zlib") {
                    args += listOf("--compression", "$localId:\${track.compression}")
                }

                if (track.type == "audio") {
                    if (track.reduceToCore) {
                        args += listOf("--reduce-to-core", "$localId")
                    }
                    if (track.aacIsSbr) {
                        args += listOf("--aac-is-sbr", "$localId:1")
                    }
                }

                if (track.type == "subtitles" && track.subCharset.isNotBlank()) {
                    args += listOf("--sub-charset", "$localId:\${track.subCharset.trim()}")
                }

                if (track.type == "video") {
                    val dispDims = track.displayDimensions?.trim().orEmpty()
                    if (DISPLAY_DIMS_REGEX.matches(dispDims) && dispDims != track.pixelDimensions?.trim()) {
                        args += listOf("--display-dimensions", "$localId:$dispDims")
                    }
                    if (track.defaultDuration.isNotBlank()) {
                        args += listOf("--default-duration", "$localId:\${track.defaultDuration.trim()}")
                    }
                    if (track.cropLeft > 0 || track.cropTop > 0 || track.cropRight > 0 || track.cropBottom > 0) {
                        args += listOf("--cropping", "$localId:\${track.cropLeft},\${track.cropTop},\${track.cropRight},\${track.cropBottom}")
                    }
                    track.stereoMode?.let { sm ->
                        if (sm >= 0) args += listOf("--stereo-mode", "$localId:$sm")
                    }
                    track.colourMatrix?.let { args += listOf("--colour-matrix-coefficients", "$localId:$it") }
                    track.colourRange?.let { args += listOf("--colour-range", "$localId:$it") }
                    track.colourTransfer?.let { args += listOf("--colour-transfer-characteristics", "$localId:$it") }
                    track.colourPrimaries?.let { args += listOf("--colour-primaries", "$localId:$it") }
                    track.maxCll?.let { args += listOf("--max-content-light", "$localId:$it") }
                    track.maxFall?.let { args += listOf("--max-frame-light", "$localId:$it") }
                    if (track.maxLuminance.isNotBlank()) args += listOf("--max-luminance", "$localId:\${track.maxLuminance.trim()}")
                    if (track.minLuminance.isNotBlank()) args += listOf("--min-luminance", "$localId:\${track.minLuminance.trim()}")
                }
            }

            args += listOf("(", sourcePath, ")")

            if (isPrimary && appendedFiles.isNotEmpty()) {
                appendedFiles.forEach { part ->
                    args += "+"
                    // Only suppress disabled track types on appended files; do not hard-copy primary
                    // track IDs because appended parts may have different internal track numbering.
                    if (videoIds.isEmpty()) args += "--no-video"
                    if (audioIds.isEmpty()) args += "--no-audio"
                    if (subIds.isEmpty()) args += "--no-subtitles"
                    if (stripExistingChapters || !chaptersXmlPath.isNullOrBlank()) {
                        args += "--no-chapters"
                    }
                    args += part.path
                }
            }
        }

        if (generateChaptersOnAppend && appendedFiles.isNotEmpty()) {
            args += listOf("--generate-chapters", "when-appending")
        }

        // External attachments (global options with explicit clean display name)
        attachments.filter { it.isExternal && it.enabled && !it.localPath.isNullOrBlank() }.forEach { att ->
            val local = att.localPath ?: return@forEach
            if (att.fileName.isNotBlank()) {
                args += listOf("--attachment-name", att.fileName)
            }
            if (att.description.isNotBlank()) {
                args += listOf("--attachment-description", att.description)
            }
            if (att.contentType.isNotBlank()) {
                args += listOf("--attachment-mime-type", att.contentType)
            }
            args += listOf("--attach-file", local)
        }

        if (!chaptersXmlPath.isNullOrBlank()) {
            args += listOf("--chapters", chaptersXmlPath)
        }

        // Output splitting & lossless parts trimming
        if (splitConfig.mode != SplitMode.NONE) {
            val splitSpec = when (splitConfig.mode) {
                SplitMode.CHAPTERS -> "chapters:all"
                else -> {
                    val cleanVal = splitConfig.value.trim()
                    if (cleanVal.isNotEmpty()) "\${splitConfig.mode.flag}:$cleanVal" else null
                }
            }
            if (splitSpec != null) {
                args += listOf("--split", splitSpec)
                if (splitConfig.maxFiles > 0) {
                    args += listOf("--split-max-files", splitConfig.maxFiles.toString())
                }
                if (splitConfig.linkFiles) {
                    args += "--link"
                }
            }
        }

        // Preserve exact UI track order across primary and external files
        val trackOrder = tracks.filter { it.selectedForMux }.mapNotNull { track ->
            val fIdx = fileIndexBySourcePath[track.sourcePath] ?: return@mapNotNull null
            "$fIdx:\${track.sourceTrackId}"
        }
        if (trackOrder.size > 1) {
            args += listOf("--track-order", trackOrder.joinToString(","))
        }

        if (extraCliArgs.isNotBlank()) {
            args += tokenizeCliArgs(extraCliArgs)
        }

        return args
    }

    fun buildExtractArgs(
        inputPath: String,
        outputDir: String,
        baseName: String,
        selectedTracks: List<EditableTrack>,
        allInternalTracks: List<EditableTrack>,
        selectedAttachments: List<EditableAttachment>,
        extractChapters: Boolean,
        chaptersSimpleOgm: Boolean,
        extractTags: Boolean,
        extractCuesheet: Boolean,
        extractTimestampsV2: Boolean
    ): List<String> {
        val args = mutableListOf(inputPath)
        val cleanOut = outputDir.trimEnd('/')
        val safeBase = baseName.replace(Regex("[^a-zA-Z0-9._-]"), "_").ifBlank { "extracted" }

        if (selectedTracks.isNotEmpty()) {
            args += "tracks"
            selectedTracks.forEach { t ->
                val ext = codecToExtension(t.codecId, t.codec)
                val lang = t.language.trim().ifBlank { "und" }
                args += "\${t.sourceTrackId}:$cleanOut/\${safeBase}_track\${t.sourceTrackId}_$lang.$ext"
            }
        }

        if (selectedAttachments.isNotEmpty()) {
            args += "attachments"
            val usedNames = mutableSetOf<String>()
            selectedAttachments.forEach { a ->
                val cleaned = a.fileName
                    .replace(Regex("[/\\\\\\\\:*?\\"<>|]"), "_")
                    .filter { it.code >= 0x20 }
                    .trim()
                    .trimStart('.')
                    .ifBlank { "attachment_\${a.id}" }
                var safeAtt = cleaned
                var suffix = 2
                while (!usedNames.add(safeAtt.lowercase())) {
                    val dot = cleaned.lastIndexOf('.')
                    safeAtt = if (dot > 0) {
                        "\${cleaned.substring(0, dot)}_\${suffix}\${cleaned.substring(dot)}"
                    } else {
                        "\${cleaned}_\${suffix}"
                    }
                    suffix++
                }
                args += "\${a.id}:$cleanOut/$safeAtt"
            }
        }

        if (extractChapters) {
            args += "chapters"
            if (chaptersSimpleOgm) {
                args += listOf("-s", "$cleanOut/\${safeBase}_chapters.txt")
            } else {
                args += "$cleanOut/\${safeBase}_chapters.xml"
            }
        }

        if (extractTags) {
            args += listOf("tags", "$cleanOut/\${safeBase}_tags.xml")
        }

        if (extractCuesheet) {
            args += listOf("cuesheet", "$cleanOut/$safeBase.cue")
        }

        val tsTargets = if (selectedTracks.isNotEmpty()) selectedTracks else allInternalTracks
        if (extractTimestampsV2 && tsTargets.isNotEmpty()) {
            args += "timestamps_v2"
            tsTargets.forEach { t ->
                args += "\${t.sourceTrackId}:$cleanOut/\${safeBase}_track\${t.sourceTrackId}_timestamps.txt"
            }
        }

        return args
    }

    fun buildPropEditArgs(
        inputPath: String,
        segmentTitle: String?,
        originalSegmentTitle: String? = null,
        dateUtc: String? = null,
        originalDateUtc: String? = null,
        segmentUid: String? = null,
        originalSegmentUid: String? = null,
        prevSegmentUid: String? = null,
        originalPrevSegmentUid: String? = null,
        nextSegmentUid: String? = null,
        originalNextSegmentUid: String? = null,
        tracks: List<EditableTrack>,
        originalTrackHeaders: Map<Int, TrackHeaderSnapshot> = emptyMap(),
        chaptersXmlPath: String? = null,
        globalTagsXmlPath: String? = null,
        clearGlobalTags: Boolean = false,
        removeChapters: Boolean = false,
        removeTags: Boolean = false,
        deleteAttachmentIds: List<Int> = emptyList(),
        attachmentOps: List<PropEditAttachmentOp> = emptyList(),
        trackStatsAction: TrackStatsAction = TrackStatsAction.NONE,
        extraCliArgs: String = ""
    ): List<String> {
        val args = mutableListOf(inputPath)
        val infoArgs = mutableListOf<String>()
        if (segmentTitle != null && (originalSegmentTitle == null || segmentTitle.trim() != originalSegmentTitle.trim())) {
            val trimmed = segmentTitle.trim()
            if (trimmed.isNotEmpty()) {
                infoArgs += listOf("--set", "title=$trimmed")
            } else {
                infoArgs += listOf("--delete", "title")
            }
        }
        val cleanDate = sanitizeIsoDate(dateUtc)
        val cleanOrigDate = sanitizeIsoDate(originalDateUtc)
        if (cleanDate != null && (originalDateUtc == null || cleanDate != cleanOrigDate)) {
            infoArgs += listOf("--set", "date=$cleanDate")
        }
        if (segmentUid != null && segmentUid.trim() != originalSegmentUid.orEmpty().trim()) {
            sanitizeHexUid(segmentUid)?.let { infoArgs += listOf("--set", "segment-uid=$it") }
        }
        if (prevSegmentUid != null && prevSegmentUid.trim() != originalPrevSegmentUid.orEmpty().trim()) {
            val clean = sanitizeHexUid(prevSegmentUid)
            if (clean != null) infoArgs += listOf("--set", "prev-uid=$clean")
            else if (prevSegmentUid.isBlank()) infoArgs += listOf("--delete", "prev-uid")
        }
        if (nextSegmentUid != null && nextSegmentUid.trim() != originalNextSegmentUid.orEmpty().trim()) {
            val clean = sanitizeHexUid(nextSegmentUid)
            if (clean != null) infoArgs += listOf("--set", "next-uid=$clean")
            else if (nextSegmentUid.isBlank()) infoArgs += listOf("--delete", "next-uid")
        }
        if (infoArgs.isNotEmpty()) {
            args += listOf("--edit", "info") + infoArgs
        }

        tracks.filterNot { it.isExternal }.forEachIndexed { idx, track ->
            val orig = originalTrackHeaders[track.id]
            val trackSelector = if (track.trackNumber > 0) track.trackNumber else idx + 1
            val lang = track.language.trim().ifBlank { "und" }
            val origLang = orig?.language?.trim()?.ifBlank { "und" }
            val trackOps = mutableListOf<String>()

            if (orig == null || lang != origLang) {
                trackOps += listOf("--set", "language=$lang")
            }
            if (orig == null || track.defaultTrack != orig.defaultTrack) {
                trackOps += listOf("--set", "flag-default=\${if (track.defaultTrack) 1 else 0}")
            }
            if (orig == null || track.forcedTrack != orig.forcedTrack) {
                trackOps += listOf("--set", "flag-forced=\${if (track.forcedTrack) 1 else 0}")
            }
            if (orig == null || track.trackEnabledFlag != orig.trackEnabledFlag) {
                trackOps += listOf("--set", "flag-enabled=\${if (track.trackEnabledFlag) 1 else 0}")
            }
            if (orig == null || track.commentaryFlag != orig.commentaryFlag) {
                trackOps += listOf("--set", "flag-commentary=\${if (track.commentaryFlag) 1 else 0}")
            }
            if (orig == null || track.hearingImpairedFlag != orig.hearingImpairedFlag) {
                trackOps += listOf("--set", "flag-hearing-impaired=\${if (track.hearingImpairedFlag) 1 else 0}")
            }
            if (orig == null || track.originalFlag != orig.originalFlag) {
                trackOps += listOf("--set", "flag-original=\${if (track.originalFlag) 1 else 0}")
            }
            if (orig == null || track.visualImpairedFlag != orig.visualImpairedFlag) {
                trackOps += listOf("--set", "flag-visual-impaired=\${if (track.visualImpairedFlag) 1 else 0}")
            }
            if (orig == null || track.textDescriptionsFlag != orig.textDescriptionsFlag) {
                trackOps += listOf("--set", "flag-text-descriptions=\${if (track.textDescriptionsFlag) 1 else 0}")
            }

            if (track.languageIetf.trim() != orig?.languageIetf?.trim().orEmpty()) {
                if (track.languageIetf.isNotBlank()) {
                    trackOps += listOf("--set", "language-ietf=\${track.languageIetf.trim()}")
                } else if (!orig?.languageIetf.isNullOrBlank()) {
                    trackOps += listOf("--delete", "language-ietf")
                }
            }
            if (orig == null || track.name.trim() != orig.name.trim()) {
                if (track.name.isNotBlank()) {
                    trackOps += listOf("--set", "name=\${track.name.trim()}")
                } else if (orig == null || orig.name.isNotBlank()) {
                    trackOps += listOf("--delete", "name")
                }
            }

            if (track.type == "video") {
                val dispDims = track.displayDimensions?.trim().orEmpty()
                val origDispDims = orig?.displayDimensions?.trim().orEmpty()
                if (dispDims != origDispDims) {
                    if (DISPLAY_DIMS_REGEX.matches(dispDims)) {
                        val parts = dispDims.lowercase().split('x')
                        if (parts.size == 2) {
                            trackOps += listOf("--set", "display-width=\${parts[0]}")
                            trackOps += listOf("--set", "display-height=\${parts[1]}")
                        }
                    } else if (dispDims.isEmpty() && origDispDims.isNotEmpty()) {
                        trackOps += listOf("--delete", "display-width")
                        trackOps += listOf("--delete", "display-height")
                    }
                }
                if (track.cropLeft != (orig?.cropLeft ?: 0)) {
                    trackOps += listOf("--set", "pixel-crop-left=\${track.cropLeft}")
                }
                if (track.cropTop != (orig?.cropTop ?: 0)) {
                    trackOps += listOf("--set", "pixel-crop-top=\${track.cropTop}")
                }
                if (track.cropRight != (orig?.cropRight ?: 0)) {
                    trackOps += listOf("--set", "pixel-crop-right=\${track.cropRight}")
                }
                if (track.cropBottom != (orig?.cropBottom ?: 0)) {
                    trackOps += listOf("--set", "pixel-crop-bottom=\${track.cropBottom}")
                }
                if (track.stereoMode != orig?.stereoMode) {
                    if (track.stereoMode != null) trackOps += listOf("--set", "stereo-mode=\${track.stereoMode}")
                    else if (orig?.stereoMode != null) trackOps += listOf("--delete", "stereo-mode")
                }
                if (track.colourMatrix != orig?.colourMatrix) {
                    if (track.colourMatrix != null) trackOps += listOf("--set", "colour-matrix-coefficients=\${track.colourMatrix}")
                    else if (orig?.colourMatrix != null) trackOps += listOf("--delete", "colour-matrix-coefficients")
                }
                if (track.colourRange != orig?.colourRange) {
                    if (track.colourRange != null) trackOps += listOf("--set", "colour-range=\${track.colourRange}")
                    else if (orig?.colourRange != null) trackOps += listOf("--delete", "colour-range")
                }
                if (track.colourTransfer != orig?.colourTransfer) {
                    if (track.colourTransfer != null) trackOps += listOf("--set", "colour-transfer-characteristics=\${track.colourTransfer}")
                    else if (orig?.colourTransfer != null) trackOps += listOf("--delete", "colour-transfer-characteristics")
                }
                if (track.colourPrimaries != orig?.colourPrimaries) {
                    if (track.colourPrimaries != null) trackOps += listOf("--set", "colour-primaries=\${track.colourPrimaries}")
                    else if (orig?.colourPrimaries != null) trackOps += listOf("--delete", "colour-primaries")
                }
                if (track.maxCll != orig?.maxCll) {
                    if (track.maxCll != null) trackOps += listOf("--set", "max-content-light=\${track.maxCll}")
                    else if (orig?.maxCll != null) trackOps += listOf("--delete", "max-content-light")
                }
                if (track.maxFall != orig?.maxFall) {
                    if (track.maxFall != null) trackOps += listOf("--set", "max-frame-light=\${track.maxFall}")
                    else if (orig?.maxFall != null) trackOps += listOf("--delete", "max-frame-light")
                }
                if (track.maxLuminance.trim() != orig?.maxLuminance.orEmpty().trim()) {
                    if (track.maxLuminance.isNotBlank()) trackOps += listOf("--set", "max-luminance=\${track.maxLuminance.trim()}")
                    else if (!orig?.maxLuminance.isNullOrBlank()) trackOps += listOf("--delete", "max-luminance")
                }
                if (track.minLuminance.trim() != orig?.minLuminance.orEmpty().trim()) {
                    if (track.minLuminance.isNotBlank()) trackOps += listOf("--set", "min-luminance=\${track.minLuminance.trim()}")
                    else if (!orig?.minLuminance.isNullOrBlank()) trackOps += listOf("--delete", "min-luminance")
                }
            }

            if (trackOps.isNotEmpty()) {
                args += listOf("--edit", "track:@$trackSelector") + trackOps
            }
        }

        // In-place attachment operations (add, replace, update name/description, delete)
        attachmentOps.forEach { op ->
            when (op.type) {
                PropEditAttachmentOpType.ADD -> {
                    val local = op.localPath ?: return@forEach
                    if (op.fileName.isNotBlank()) args += listOf("--attachment-name", op.fileName)
                    if (op.mimeType.isNotBlank()) args += listOf("--attachment-mime-type", op.mimeType)
                    if (op.description.isNotBlank()) args += listOf("--attachment-description", op.description)
                    args += listOf("--add-attachment", local)
                }
                PropEditAttachmentOpType.REPLACE -> {
                    val local = op.localPath ?: return@forEach
                    val tid = op.targetAttachmentId ?: return@forEach
                    if (op.fileName.isNotBlank()) args += listOf("--attachment-name", op.fileName)
                    if (op.mimeType.isNotBlank()) args += listOf("--attachment-mime-type", op.mimeType)
                    if (op.description.isNotBlank()) args += listOf("--attachment-description", op.description)
                    args += listOf("--replace-attachment", "$tid:$local")
                }
                PropEditAttachmentOpType.UPDATE -> {
                    val tid = op.targetAttachmentId ?: return@forEach
                    if (op.fileName.isNotBlank()) args += listOf("--attachment-name", op.fileName)
                    // Passing empty string clears an existing description in mkvpropedit
                    args += listOf("--attachment-description", op.description)
                    args += listOf("--update-attachment", tid.toString())
                }
            }
        }

        deleteAttachmentIds.distinct().forEach { id ->
            args += listOf("--delete-attachment", id.toString())
        }

        when (trackStatsAction) {
            TrackStatsAction.ADD -> args += "--add-track-statistics-tags"
            TrackStatsAction.DELETE -> args += "--delete-track-statistics-tags"
            TrackStatsAction.NONE -> Unit
        }

        if (removeTags) {
            args += listOf("--tags", "all:")
        } else if (clearGlobalTags) {
            args += listOf("--tags", "global:")
        } else if (!globalTagsXmlPath.isNullOrBlank()) {
            args += listOf("--tags", "global:$globalTagsXmlPath")
        }

        if (removeChapters) {
            args += listOf("--chapters", "")
        } else if (chaptersXmlPath != null) {
            args += listOf("--chapters", chaptersXmlPath)
        }

        if (extraCliArgs.isNotBlank()) {
            args += tokenizeCliArgs(extraCliArgs)
        }

        return args
    }

    fun serializeGlobalTagsXml(fields: GlobalTagFields): String {
        fun esc(s: String): String = s
            .filter { ch -> ch == '\\n' || ch == '\\r' || ch == '\\t' || ch.code >= 0x20 }
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\\"", "&quot;")
            .replace("'", "&apos;")
        val pairs = buildList {
            if (fields.title.isNotBlank()) add("TITLE" to fields.title.trim())
            if (fields.director.isNotBlank()) add("DIRECTOR" to fields.director.trim())
            if (fields.dateReleased.isNotBlank()) add("DATE_RELEASED" to fields.dateReleased.trim())
            if (fields.imdb.isNotBlank()) add("IMDB" to fields.imdb.trim())
            if (fields.summary.isNotBlank()) add("SUMMARY" to fields.summary.trim())
        }
        val simpleTags = pairs.joinToString("\\n") { (k, v) ->
            """    <Simple>
      <Name>$k</Name>
      <String>\${esc(v)}</String>
    </Simple>"""
        }
        return """<?xml version="1.0" encoding="UTF-8"?>
<Tags>
  <Tag>
    <Targets />
$simpleTags
  </Tag>
</Tags>
"""
    }

    private fun escapeXml(s: String): String = s
        .filter { ch -> ch == '\\n' || ch == '\\r' || ch == '\\t' || ch.code >= 0x20 }
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\\"", "&quot;")
        .replace("'", "&apos;")

    private fun unescapeXml(s: String): String {
        val noCdata = s.replace(Regex("<!\\\\[CDATA\\\\[(.*?)\\\\]\\\\]>", RegexOption.DOT_MATCHES_ALL)) { it.groupValues[1] }
        val decodedNums = noCdata.replace(Regex("&#(x[0-9a-fA-F]+|\\\\d+);")) { m ->
            val raw = m.groupValues[1]
            val cp = if (raw.startsWith("x", ignoreCase = true)) {
                raw.substring(1).toIntOrNull(16)
            } else {
                raw.toIntOrNull(10)
            }
            if (cp != null && Character.isValidCodePoint(cp)) String(Character.toChars(cp)) else m.value
        }
        return decodedNums
            .replace("&apos;", "'")
            .replace("&quot;", "\\"")
            .replace("&gt;", ">")
            .replace("&lt;", "<")
            .replace("&amp;", "&")
            .trim()
    }

    private val CHAPTER_TS_REGEX = Regex("""^(\\d{1,3}):([0-5]?\\d):([0-5]?\\d)(?:\\.(\\d{1,9}))?$""")

    fun isValidChapterTimestamp(raw: String): Boolean {
        return CHAPTER_TS_REGEX.matches(raw.trim())
    }

    fun parseGlobalTagsXml(xml: String): GlobalTagFields {
        if (xml.isBlank()) return GlobalTagFields()
        val tagBlockRegex = Regex("<Tag(?:\\\\s[^>]*)?>(.*?)</Tag>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
        val nonGlobalTargetRegex = Regex("<(?:TrackUID|ChapterUID|EditionUID|AttachmentUID)(?:\\\\s[^>]*)?>", RegexOption.IGNORE_CASE)
        val nameRegex = Regex("<Name(?:\\\\s[^>]*)?>(.*?)</Name>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
        val stringRegex = Regex("<String(?:\\\\s[^>]*)?>(.*?)</String>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
        val simpleTokenRegex = Regex("</?Simple(?:\\\\s[^>]*)?>", RegexOption.IGNORE_CASE)

        var title = ""
        var director = ""
        var dateReleased = ""
        var imdb = ""
        var summary = ""

        for (tagMatch in tagBlockRegex.findAll(xml)) {
            val block = tagMatch.groupValues[1]
            if (nonGlobalTargetRegex.containsMatchIn(block)) continue
            // Extract top-level <Simple>...</Simple> blocks safely even if nested
            var depth = 0
            var topStart = -1
            for (tok in simpleTokenRegex.findAll(block)) {
                val isClose = tok.value.startsWith("</")
                if (!isClose) {
                    if (depth == 0) topStart = tok.range.last + 1
                    depth++
                } else if (depth > 0) {
                    depth--
                    if (depth == 0 && topStart >= 0) {
                        val simpleBody = block.substring(topStart, tok.range.first)
                        // Remove any nested <Simple> sub-blocks before reading Name/String
                        val flatBody = simpleBody.replace(
                            Regex("<Simple(?:\\\\s[^>]*)?>.*?</Simple>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE)),
                            ""
                        )
                        val rawName = nameRegex.find(flatBody)?.groupValues?.get(1) ?: continue
                        val rawVal = stringRegex.find(flatBody)?.groupValues?.get(1) ?: continue
                        val name = unescapeXml(rawName).uppercase()
                        val value = unescapeXml(rawVal)
                        if (value.isBlank()) continue
                        when (name) {
                            "TITLE" -> if (title.isBlank()) title = value
                            "DIRECTOR" -> if (director.isBlank()) director = value
                            "DATE_RELEASED" -> if (dateReleased.isBlank()) dateReleased = value
                            "IMDB" -> if (imdb.isBlank()) imdb = value
                            "SUMMARY" -> if (summary.isBlank()) summary = value
                        }
                        topStart = -1
                    }
                }
            }
        }
        return GlobalTagFields(
            title = title,
            director = director,
            dateReleased = dateReleased,
            imdb = imdb,
            summary = summary
        )
    }

    fun serializeOgmChapters(chapters: List<EditableChapter>): String {
        return chapters.mapIndexed { idx, ch ->
            val num = String.format(java.util.Locale.US, "%02d", idx + 1)
            "CHAPTER$num=\${ch.startTime}\\nCHAPTER\${num}NAME=\${ch.title}"
        }.joinToString("\\n")
    }

    fun parseYoutubeTimestamps(raw: String, totalDurationSec: Long = 0L): List<EditableChapter> {
        val lineRegex = Regex("""^\\s*(?:\\[)?(\\d{1,2}:\\d{2}(?::\\d{2})?)(?:\\.(\\d{1,3}))?(?:\\])?\\s*[-–—:|]?\\s*(.+?)\\s*$""")
        val entries = mutableListOf<Pair<String, String>>()
        raw.lineSequence().forEach { line ->
            val m = lineRegex.matchEntire(line.trim()) ?: return@forEach
            val rawTime = m.groupValues[1]
            val ms = m.groupValues[2].padEnd(3, '0').ifEmpty { "000" }
            val parts = rawTime.split(":")
            val normalized = when (parts.size) {
                2 -> String.format(java.util.Locale.US, "00:%02d:%02d.%s", parts[0].toIntOrNull() ?: 0, parts[1].toIntOrNull() ?: 0, ms)
                3 -> String.format(java.util.Locale.US, "%02d:%02d:%02d.%s", parts[0].toIntOrNull() ?: 0, parts[1].toIntOrNull() ?: 0, parts[2].toIntOrNull() ?: 0, ms)
                else -> "00:00:00.000"
            }
            val title = m.groupValues[3].trim().ifBlank { "Chapter \${entries.size + 1}" }
            entries += normalized to title
        }
        if (entries.isEmpty()) return emptyList()
        val baseUid = System.currentTimeMillis()
        val endFallback = if (totalDurationSec > 0L) {
            val h = totalDurationSec / 3600L
            val m = (totalDurationSec % 3600L) / 60L
            val s = totalDurationSec % 60L
            String.format(java.util.Locale.US, "%02d:%02d:%02d.000", h, m, s)
        } else entries.last().first
        return entries.mapIndexed { idx, (start, title) ->
            val end = entries.getOrNull(idx + 1)?.first ?: endFallback
            EditableChapter(
                uid = baseUid + idx,
                startTime = start,
                endTime = end,
                title = title,
                language = "eng",
                hidden = false,
                enabled = true
            )
        }
    }

    fun normalizeChapterTimestamp(raw: String): String {
        val trimmed = raw.trim().ifBlank { "00:00:00.000" }
        val m = CHAPTER_TS_REGEX.matchEntire(trimmed)
        if (m != null) {
            val h = (m.groupValues[1].toIntOrNull() ?: 0)
            val min = (m.groupValues[2].toIntOrNull() ?: 0)
            val sec = (m.groupValues[3].toIntOrNull() ?: 0)
            val frac = m.groupValues[4].padEnd(9, '0').take(9)
            return String.format(java.util.Locale.US, "%02d:%02d:%02d.%s", h, min, sec, frac)
        }
        // Handle MM:SS or MM:SS.mmm gracefully
        val parts = trimmed.split(".", limit = 2)
        val segs = parts[0].split(":")
        val hms = when (segs.size) {
            2 -> String.format(
                java.util.Locale.US,
                "00:%02d:%02d",
                (segs[0].toIntOrNull() ?: 0).coerceIn(0, 59),
                (segs[1].toIntOrNull() ?: 0).coerceIn(0, 59)
            )
            3 -> String.format(
                java.util.Locale.US,
                "%02d:%02d:%02d",
                (segs[0].toIntOrNull() ?: 0).coerceAtLeast(0),
                (segs[1].toIntOrNull() ?: 0).coerceIn(0, 59),
                (segs[2].toIntOrNull() ?: 0).coerceIn(0, 59)
            )
            else -> "00:00:00"
        }
        val frac = if (parts.size == 2) {
            parts[1].filter { it.isDigit() }.take(9).padEnd(9, '0')
        } else {
            "000000000"
        }
        return "$hms.$frac"
    }

    fun serializeChaptersXml(chapters: List<EditableChapter>): String {
        val atoms = chapters.joinToString("\\n") { ch ->
            val escaped = escapeXml(ch.title)
            val startTs = normalizeChapterTimestamp(ch.startTime)
            val endTs = normalizeChapterTimestamp(ch.endTime)
            val lang = escapeXml(ch.language.trim().ifBlank { "eng" })
            val uidUnsigned = ch.uid.toULong().toString()
            """    <ChapterAtom>
      <ChapterUID>$uidUnsigned</ChapterUID>
      <ChapterTimeStart>$startTs</ChapterTimeStart>
      <ChapterTimeEnd>$endTs</ChapterTimeEnd>
      <ChapterFlagHidden>\${if (ch.hidden) 1 else 0}</ChapterFlagHidden>
      <ChapterFlagEnabled>\${if (ch.enabled) 1 else 0}</ChapterFlagEnabled>
      <ChapterDisplay>
        <ChapterString>$escaped</ChapterString>
        <ChapterLanguage>$lang</ChapterLanguage>
      </ChapterDisplay>
    </ChapterAtom>"""
        }
        return """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE Chapters SYSTEM "matroskachapters.dtd">
<Chapters>
  <EditionEntry>
    <EditionFlagHidden>0</EditionFlagHidden>
    <EditionFlagDefault>1</EditionFlagDefault>
$atoms
  </EditionEntry>
</Chapters>"""
    }

    fun parseChaptersXml(xml: String): List<EditableChapter> {
        if (xml.isBlank()) return emptyList()
        val atomTokenRegex = Regex("</?ChapterAtom(?:\\\\s[^>]*)?>", RegexOption.IGNORE_CASE)
        fun tagValue(block: String, tag: String): String? =
            Regex("""<$tag(?:\\s[^>]*)?>(.*?)</$tag>""", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
                .find(block)?.groupValues?.get(1)?.trim()

        fun shortenTs(raw: String?): String {
            val s = raw?.trim().orEmpty()
            if (s.isEmpty()) return "00:00:00.000"
            val parts = s.split(".", limit = 2)
            return if (parts.size == 2) {
                "\${parts[0]}.\${parts[1].take(3).padEnd(3, '0')}"
            } else {
                "$s.000"
            }
        }

        val usedUids = mutableSetOf<Long>()
        val result = mutableListOf<EditableChapter>()
        var depth = 0
        var topStart = -1
        for (tok in atomTokenRegex.findAll(xml)) {
            val isClose = tok.value.startsWith("</")
            if (!isClose) {
                if (depth == 0) topStart = tok.range.last + 1
                depth++
            } else if (depth > 0) {
                depth--
                if (depth == 0 && topStart >= 0) {
                    val rawBlock = xml.substring(topStart, tok.range.first)
                    val flatBlock = rawBlock.replace(
                        Regex("<ChapterAtom(?:\\\\s[^>]*)?>.*?</ChapterAtom>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE)),
                        ""
                    )
                    val idx = result.size
                    val rawUid = tagValue(flatBlock, "ChapterUID")
                    var uid = rawUid?.toULongOrNull()?.toLong() ?: (System.currentTimeMillis() + idx)
                    while (!usedUids.add(uid)) uid++
                    val start = shortenTs(tagValue(flatBlock, "ChapterTimeStart"))
                    val end = shortenTs(tagValue(flatBlock, "ChapterTimeEnd") ?: start)
                    val title = unescapeXml(tagValue(flatBlock, "ChapterString") ?: "Chapter \${idx + 1}")
                        .ifBlank { "Chapter \${idx + 1}" }
                    val lang = unescapeXml(tagValue(flatBlock, "ChapterLanguage").orEmpty()).ifBlank { "eng" }
                    val hidden = tagValue(flatBlock, "ChapterFlagHidden") == "1"
                    val enabled = tagValue(flatBlock, "ChapterFlagEnabled") != "0"
                    result += EditableChapter(
                        uid = uid,
                        startTime = start,
                        endTime = end,
                        title = title,
                        language = lang,
                        hidden = hidden,
                        enabled = enabled
                    )
                    topStart = -1
                }
            }
        }
        return result
    }

    fun parseOgmChapters(text: String): List<EditableChapter> {
        if (text.isBlank()) return emptyList()
        val timeRegex = Regex("""^CHAPTER(\\d+)=(.+)$""", RegexOption.IGNORE_CASE)
        val nameRegex = Regex("""^CHAPTER(\\d+)NAME=(.*)$""", RegexOption.IGNORE_CASE)
        val times = linkedMapOf<Int, String>()
        val names = linkedMapOf<Int, String>()

        text.lineSequence().forEach { rawLine ->
            val line = rawLine.trim().removePrefix("\\uFEFF")
            if (line.isEmpty()) return@forEach
            val nameMatch = nameRegex.matchEntire(line)
            if (nameMatch != null) {
                val idx = nameMatch.groupValues[1].toIntOrNull() ?: return@forEach
                names[idx] = nameMatch.groupValues[2].trim()
                return@forEach
            }
            val timeMatch = timeRegex.matchEntire(line)
            if (timeMatch != null) {
                val idx = timeMatch.groupValues[1].toIntOrNull() ?: return@forEach
                times[idx] = timeMatch.groupValues[2].trim()
            }
        }

        if (times.isEmpty()) return emptyList()
        val orderedKeys = times.keys.sorted()
        val baseUid = System.currentTimeMillis()
        return orderedKeys.mapIndexed { pos, key ->
            val rawStart = times[key].orEmpty().ifBlank { "00:00:00.000" }
            val nextKey = orderedKeys.getOrNull(pos + 1)
            val rawEnd = if (nextKey != null) times[nextKey].orEmpty().ifBlank { rawStart } else rawStart
            val title = names[key]?.ifBlank { null } ?: "Chapter \${pos + 1}"
            EditableChapter(
                uid = baseUid + pos,
                startTime = rawStart,
                endTime = rawEnd,
                title = title,
                language = "eng",
                hidden = false,
                enabled = true
            )
        }
    }

    fun parseChaptersAuto(content: String): List<EditableChapter> {
        val trimmed = content.trim()
        if (trimmed.isEmpty()) return emptyList()
        return if (trimmed.contains("<ChapterAtom", ignoreCase = true) || trimmed.startsWith("<")) {
            parseChaptersXml(trimmed)
        } else {
            parseOgmChapters(trimmed)
        }
    }
}
`;

  const safStorageHelperKt = `package ${pkg}.core.storage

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
        val target = File(stagingDir, "\${prefix}\${System.currentTimeMillis()}_$safeName")

        val freeBytes = getAvailableSpaceForPath(stagingDir.absolutePath)
        if (meta.sizeBytes > 0L && freeBytes > 0L && freeBytes < meta.sizeBytes + (32L * 1024L * 1024L)) {
            error("Not enough free cache space to import \${meta.displayName}. Grant Direct Storage Access to open it zero-copy without copying.")
        }

        val input = context.contentResolver.openInputStream(uri)
            ?: error("Android denied read access to \${meta.displayName}. Please pick the file via the system file picker.")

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
            val target = File(outputDir, "\${safeBase}_edited.\$ext")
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
                    val backup = File(target.parentFile, ".\${target.name}.mkvstudio_bak")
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
                        val tmpSibling = File(parent, ".\${target.name}.mkvstudio_tmp_\${System.currentTimeMillis()}")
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
                    val tempName = if (existingDoc != null && existingDoc.isFile) ".tmp_\${System.currentTimeMillis()}_$cleanName" else cleanName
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

    suspend fun writeChaptersXml(xmlContent: String, fileName: String = "chapters_\${System.currentTimeMillis()}.xml"): File =
        withContext(Dispatchers.IO) {
            stagingDir.mkdirs()
            File(stagingDir, fileName).apply { writeText(xmlContent, Charsets.UTF_8) }
        }

    suspend fun writeTagsXml(xmlContent: String, fileName: String = "global_tags_\${System.currentTimeMillis()}.xml"): File =
        withContext(Dispatchers.IO) {
            stagingDir.mkdirs()
            File(stagingDir, fileName).apply { writeText(xmlContent, Charsets.UTF_8) }
        }
}
`;

  const mkvJobServiceKt = `package ${pkg}.service

import android.app.Notification
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import ${pkg}.MainActivity
import ${pkg}.MkvStudioApp
import ${pkg}.R

object MkvJobControlBus {
    @Volatile
    var onCancelRequested: ((String) -> Unit)? = null
}

/**
 * Foreground Service keeping long-running 4K Matroska muxing, extraction, and in-place
 * header patching jobs alive with interactive Cancel notification controls and completion alerts.
 */
class MkvJobService : Service() {

    companion object {
        const val ACTION_START = "${pkg}.action.START_JOB"
        const val ACTION_UPDATE = "${pkg}.action.UPDATE_JOB"
        const val ACTION_CANCEL_JOB = "${pkg}.action.CANCEL_JOB"
        const val ACTION_COMPLETE = "${pkg}.action.COMPLETE_JOB"
        const val ACTION_STOP = "${pkg}.action.STOP_JOB"
        const val EXTRA_TITLE = "extra_title"
        const val EXTRA_PROGRESS = "extra_progress"
        const val EXTRA_JOB_ID = "extra_job_id"
        const val EXTRA_SUCCESS = "extra_success"
        const val EXTRA_SUMMARY = "extra_summary"
        const val NOTIFICATION_ID = 4401
        const val COMPLETION_NOTIFICATION_ID = 4402
        @Volatile
        var isRunning: Boolean = false
    }

    private var isForeground = false
    private var currentJobId: String = ""

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onTimeout(startId: Int, fgsType: Int) {
        // Required on Android 15–17 (API 35–37) to avoid RemoteServiceException when dataSync hits 6h limit
        runCatching {
            if (isForeground) {
                stopForeground(STOP_FOREGROUND_DETACH)
                isForeground = false
            }
            isRunning = false
            stopSelf(startId)
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> {
                val title = intent.getStringExtra(EXTRA_TITLE) ?: "Running MKVToolNix job"
                val jobId = intent.getStringExtra(EXTRA_JOB_ID).orEmpty()
                currentJobId = jobId
                val notification = buildProgressNotification(title, 0, jobId)
                runCatching {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        startForeground(
                            NOTIFICATION_ID,
                            notification,
                            ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
                        )
                    } else {
                        startForeground(NOTIFICATION_ID, notification)
                    }
                    isForeground = true
                    isRunning = true
                }.onFailure {
                    isRunning = false
                    stopSelf()
                }
            }
            ACTION_UPDATE -> {
                val title = intent.getStringExtra(EXTRA_TITLE) ?: "Processing Matroska container"
                val progress = intent.getIntExtra(EXTRA_PROGRESS, 0)
                val jobId = intent.getStringExtra(EXTRA_JOB_ID)?.ifBlank { currentJobId } ?: currentJobId
                runCatching {
                    val manager = getSystemService(NotificationManager::class.java)
                    manager?.notify(NOTIFICATION_ID, buildProgressNotification(title, progress, jobId))
                }
            }
            ACTION_CANCEL_JOB -> {
                val jobId = intent.getStringExtra(EXTRA_JOB_ID)?.ifBlank { currentJobId } ?: currentJobId
                if (jobId.isNotBlank()) {
                    MkvJobControlBus.onCancelRequested?.invoke(jobId)
                }
            }
            ACTION_COMPLETE -> {
                val title = intent.getStringExtra(EXTRA_TITLE) ?: "MKVToolNix job finished"
                val success = intent.getBooleanExtra(EXTRA_SUCCESS, true)
                val summary = intent.getStringExtra(EXTRA_SUMMARY)
                    ?: if (success) "Completed successfully" else "Job failed — open app to view details"
                val notifId = intent.getStringExtra(EXTRA_JOB_ID)?.takeIf { it.isNotBlank() }?.hashCode()
                    ?: COMPLETION_NOTIFICATION_ID
                runCatching {
                    val manager = getSystemService(NotificationManager::class.java)
                    manager?.notify(notifId, buildCompletionNotification(title, summary))
                }
            }
            ACTION_STOP -> {
                runCatching {
                    if (isForeground) {
                        stopForeground(STOP_FOREGROUND_REMOVE)
                        isForeground = false
                    }
                    isRunning = false
                    stopSelf()
                }
            }
        }
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        isForeground = false
        isRunning = false
        super.onDestroy()
    }

    private fun openAppPendingIntent(): PendingIntent {
        val openIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        return PendingIntent.getActivity(
            this,
            101,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun buildProgressNotification(title: String, progress: Int, jobId: String): Notification {
        val clamped = progress.coerceIn(0, 100)
        val stageLabel = when {
            clamped <= 0 -> "Preparing streams…"
            clamped < 15 -> "Reading container · $clamped%"
            clamped < 85 -> "Processing tracks · $clamped%"
            else -> "Finalizing container · $clamped%"
        }

        // Android 16/17 Live Updates (Promoted Ongoing Notification with ProgressStyle)
        val progressStyle = NotificationCompat.ProgressStyle()
            .setProgressSegments(
                listOf(
                    NotificationCompat.ProgressStyle.Segment(15).setColor(0xFF60A5FA.toInt()),
                    NotificationCompat.ProgressStyle.Segment(70).setColor(0xFF3B64F4.toInt()),
                    NotificationCompat.ProgressStyle.Segment(15).setColor(0xFF34D399.toInt())
                )
            )
        if (clamped == 0) {
            progressStyle.setProgressIndeterminate(true)
        } else {
            progressStyle.setProgress(clamped)
        }

        val builder = NotificationCompat.Builder(this, MkvStudioApp.JOBS_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification_jobs)
            .setContentTitle(title)
            .setContentText(stageLabel)
            .setContentIntent(openAppPendingIntent())
            .setCategory(NotificationCompat.CATEGORY_PROGRESS)
            .setStyle(progressStyle)
            .setRequestPromotedOngoing(true)
            .setShortCriticalText(if (clamped > 0) "$clamped%" else "MKV")
            .setOnlyAlertOnce(true)
            .setOngoing(true)

        if (jobId.isNotBlank()) {
            val cancelIntent = Intent(this, MkvJobService::class.java).apply {
                action = ACTION_CANCEL_JOB
                putExtra(EXTRA_JOB_ID, jobId)
            }
            val cancelPi = PendingIntent.getService(
                this,
                jobId.hashCode(),
                cancelIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            builder.addAction(0, "Cancel", cancelPi)
        }
        return builder.build()
    }

    private fun buildCompletionNotification(title: String, summary: String): Notification {
        val openPi = openAppPendingIntent()
        return NotificationCompat.Builder(this, MkvStudioApp.JOBS_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification_jobs)
            .setContentTitle(title)
            .setContentText(summary)
            .setContentIntent(openPi)
            .setAutoCancel(true)
            .addAction(0, "Open App", openPi)
            .build()
    }
}
`;

  const viewModelKt = `package ${pkg}.viewmodel

import android.app.Application
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.os.BatteryManager
import android.os.SystemClock
import androidx.compose.runtime.Immutable
import androidx.core.content.ContextCompat
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import ${pkg}.core.engine.ExecutionEvent
import ${pkg}.core.engine.MkvBinaryRunner
import ${pkg}.core.engine.MkvCommandBuilder
import ${pkg}.core.storage.SafStorageHelper
import ${pkg}.data.model.*
import ${pkg}.service.MkvJobControlBus
import ${pkg}.service.MkvJobService
import android.app.NotificationManager
import android.app.PendingIntent
import androidx.core.app.NotificationCompat
import ${pkg}.MainActivity
import ${pkg}.MkvStudioApp
import ${pkg}.R
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicLong

@Immutable
data class MkvStudioUiState(
    val activeFilePath: String? = null,
    val activeFileUri: String? = null,
    val isDirectFilePath: Boolean = false,
    val hasAllFilesAccess: Boolean = false,
    val overwriteOriginal: Boolean = true,
    val lowBatteryGuardEnabled: Boolean = true,
    val lowBatteryWarning: String? = null,
    val advancedSettings: AdvancedMkvSettings = AdvancedMkvSettings(),
    val muxWebmMode: Boolean = false,
    val muxStripGlobalTags: Boolean = false,
    val muxStripTrackTags: Boolean = false,
    val muxGenerateChaptersOnAppend: Boolean = false,
    val customMuxCliArgs: String = "",
    val customPropEditCliArgs: String = "",
    val themeMode: AppThemeMode = AppThemeMode.SYSTEM,
    val accentPalette: AppAccentPalette = AppAccentPalette.COBALT,
    val contrastLevel: AppContrastLevel = AppContrastLevel.SYSTEM,
    val hapticsEnabled: Boolean = true,
    val recentFiles: List<RecentFileEntry> = emptyList(),
    val coverPreviewPath: String? = null,
    val activeFileName: String = "No Matroska file loaded",
    val containerType: String = "Matroska",
    val isMatroskaContainer: Boolean = true,
    val fileSizeBytes: Long = 0L,
    val segmentTitle: String = "",
    val dateUtc: String = "",
    val segmentUid: String = "",
    val prevSegmentUid: String = "",
    val nextSegmentUid: String = "",
    val originalSegmentTitle: String = "",
    val originalDateUtc: String = "",
    val originalSegmentUid: String = "",
    val originalPrevSegmentUid: String = "",
    val originalNextSegmentUid: String = "",
    val originalTrackHeaders: Map<Int, TrackHeaderSnapshot> = emptyMap(),
    val initialPermissionsPrompted: Boolean = true,
    val propEditAttachmentOps: List<PropEditAttachmentOp> = emptyList(),
    val trackStatsAction: TrackStatsAction = TrackStatsAction.NONE,
    val globalTagFields: GlobalTagFields = GlobalTagFields(),
    val originalGlobalTagFields: GlobalTagFields = GlobalTagFields(),
    val outputFileName: String = "output_muxed.mkv",
    val outputDirectoryPath: String = "",
    val availableStorageBytes: Long = 0L,
    val muxingApp: String = "",
    val writingApp: String = "",
    val durationSeconds: Long = 0L,
    val globalTagsCount: Int = 0,
    val sourceChapterCount: Int = 0,
    val tracks: List<EditableTrack> = emptyList(),
    val appendedFiles: List<AppendedFile> = emptyList(),
    val attachments: List<EditableAttachment> = emptyList(),
    val chapters: List<EditableChapter> = emptyList(),
    val chaptersModified: Boolean = false,
    val deleteAttachmentIds: Set<Int> = emptySet(),
    val removeChaptersOnPropEdit: Boolean = false,
    val removeTagsOnPropEdit: Boolean = false,
    val splitConfig: SplitConfig = SplitConfig(),
    val rawIdentifyJson: String = "",
    val ebmlTreeDump: String = "",
    val jobs: List<MkvJobRecord> = emptyList(),
    val binaryStatus: Map<MkvTool, Boolean> = emptyMap(),
    val toolVersions: Map<MkvTool, String> = emptyMap(),
    val cacheUsageBytes: Long = 0L,
    val isLoadingFile: Boolean = false,
    val loadProgress: Int? = null,
    val statusMessage: String? = null,
    val errorMessage: String? = null
)

private data class OverwriteTarget(
    val directPath: String?,
    val uriString: String?,
    val stagedPathToSync: String?,
    val isInPlaceAlready: Boolean = false
)

class MkvStudioViewModel(application: Application) : AndroidViewModel(application) {

    private val runner = MkvBinaryRunner(application)
    private val storage = SafStorageHelper(application)
    private val prefs = application.getSharedPreferences("mkv_studio_prefs", Context.MODE_PRIVATE)
    private val prefsJson = Json { ignoreUnknownKeys = true; isLenient = true }
    private var pendingGuardedAction: (() -> Unit)? = null
    private var loadContainerJob: Job? = null
    private val chapterUidCounter = AtomicLong(System.currentTimeMillis())
    private val inFlightProtectedPaths: MutableSet<String> = ConcurrentHashMap.newKeySet()
    private val activeJobCoroutines = ConcurrentHashMap<String, Job>()
    private val pendingJobQueue = ArrayDeque<PendingJobSpec>()

    private data class PendingJobSpec(
        val jobId: String,
        val title: String,
        val tool: MkvTool,
        val args: List<String>,
        val outputPath: String?,
        val overwriteTarget: OverwriteTarget?,
        val tempFilesToProtect: List<String>
    )

    private fun loadSavedThemeMode(): AppThemeMode {
        val raw = prefs.getString("theme_mode", AppThemeMode.SYSTEM.name)
        return AppThemeMode.entries.firstOrNull { it.name == raw } ?: AppThemeMode.SYSTEM
    }

    private fun loadSavedAccentPalette(): AppAccentPalette {
        val defaultAccent = ${config.enableDynamicColor ? 'AppAccentPalette.DYNAMIC' : 'AppAccentPalette.COBALT'}
        val raw = prefs.getString("accent_palette", defaultAccent.name)
        return AppAccentPalette.entries.firstOrNull { it.name == raw } ?: defaultAccent
    }

    private fun loadSavedContrastLevel(): AppContrastLevel {
        val raw = prefs.getString("contrast_level", AppContrastLevel.SYSTEM.name)
        return AppContrastLevel.entries.firstOrNull { it.name == raw } ?: AppContrastLevel.SYSTEM
    }

    private fun loadSavedAdvancedSettings(): AdvancedMkvSettings = AdvancedMkvSettings(
        trimClipEnabled = prefs.getBoolean("adv_trim_clip", false),
        audioAdvancedEnabled = prefs.getBoolean("adv_audio", false),
        videoGeometryHdrEnabled = prefs.getBoolean("adv_video_hdr", false),
        matroskaV4FlagsEnabled = prefs.getBoolean("adv_v4_flags", false),
        subWebmSanitizerEnabled = prefs.getBoolean("adv_sub_webm", false),
        proCliModeEnabled = prefs.getBoolean("adv_pro_cli", false),
        healthAuditAndChapterToolsEnabled = prefs.getBoolean("adv_health_chapters", false)
    )

    private fun saveAdvancedSettings(settings: AdvancedMkvSettings) {
        prefs.edit()
            .putBoolean("adv_trim_clip", settings.trimClipEnabled)
            .putBoolean("adv_audio", settings.audioAdvancedEnabled)
            .putBoolean("adv_video_hdr", settings.videoGeometryHdrEnabled)
            .putBoolean("adv_v4_flags", settings.matroskaV4FlagsEnabled)
            .putBoolean("adv_sub_webm", settings.subWebmSanitizerEnabled)
            .putBoolean("adv_pro_cli", settings.proCliModeEnabled)
            .putBoolean("adv_health_chapters", settings.healthAuditAndChapterToolsEnabled)
            .apply()
    }

    private fun loadRecentFiles(): List<RecentFileEntry> {
        val raw = prefs.getString("recent_files_json", null) ?: return emptyList()
        return runCatching { prefsJson.decodeFromString<List<RecentFileEntry>>(raw) }.getOrDefault(emptyList())
    }

    private fun saveRecentFiles(list: List<RecentFileEntry>) {
        runCatching {
            prefs.edit().putString("recent_files_json", prefsJson.encodeToString(list)).apply()
        }
    }

    private val _uiState = MutableStateFlow(
        MkvStudioUiState(
            hasAllFilesAccess = storage.hasAllFilesAccess(),
            initialPermissionsPrompted = prefs.getBoolean("initial_permissions_prompted", false),
            overwriteOriginal = prefs.getBoolean("overwrite_original", true),
            lowBatteryGuardEnabled = prefs.getBoolean("low_battery_guard", true),
            advancedSettings = loadSavedAdvancedSettings(),
            themeMode = loadSavedThemeMode(),
            accentPalette = loadSavedAccentPalette(),
            contrastLevel = loadSavedContrastLevel(),
            hapticsEnabled = prefs.getBoolean("haptics_enabled", true),
            binaryStatus = MkvTool.entries.associateWith { true }
        )
    )
    val uiState: StateFlow<MkvStudioUiState> = _uiState.asStateFlow()

    init {
        MkvJobControlBus.onCancelRequested = { jobId ->
            viewModelScope.launch { cancelJob(jobId) }
        }
        viewModelScope.launch {
            // Hydrate lightweight local metadata off the Main thread immediately so frame 1 is silky-smooth
            val (recents, outDirPath, binaries, availNow) = withContext(Dispatchers.IO) {
                QuadStartupInfo(
                    recentFiles = loadRecentFiles(),
                    outputDirectoryPath = storage.outputDir.absolutePath,
                    binaryStatus = runner.areBinariesAvailable(),
                    availableStorageBytes = storage.getAvailableOutputSpaceBytes()
                )
            }
            _uiState.update {
                it.copy(
                    recentFiles = recents,
                    outputDirectoryPath = outDirPath,
                    binaryStatus = binaries,
                    availableStorageBytes = availNow,
                    hasAllFilesAccess = storage.hasAllFilesAccess()
                )
            }
            // Defer heavy cache directory walk and 4x native C++ --version subprocess forks until after UI settles
            delay(1500L)
            withContext(Dispatchers.IO) {
                val s = _uiState.value
                storage.clearUnnecessaryCaches(keepPaths = activeProtectedPaths(s))
            }
            val versions = runner.queryToolVersions()
            val (availAfter, cacheBytes) = withContext(Dispatchers.IO) {
                val s = _uiState.value
                storage.getAvailableOutputSpaceBytes() to
                    storage.getCacheUsageBytes(activeProtectedPaths(s), deletableJobOutputPaths(s))
            }
            _uiState.update {
                it.copy(
                    toolVersions = versions,
                    availableStorageBytes = availAfter,
                    cacheUsageBytes = cacheBytes,
                    hasAllFilesAccess = storage.hasAllFilesAccess()
                )
            }
        }
    }

    private data class QuadStartupInfo(
        val recentFiles: List<RecentFileEntry>,
        val outputDirectoryPath: String,
        val binaryStatus: Map<MkvTool, Boolean>,
        val availableStorageBytes: Long
    )

    fun markInitialPermissionsPrompted() {
        prefs.edit().putBoolean("initial_permissions_prompted", true).apply()
        _uiState.update { it.copy(initialPermissionsPrompted = true) }
    }

    override fun onCleared() {
        MkvJobControlBus.onCancelRequested = null
        super.onCleared()
    }

    fun dismissError() = _uiState.update { it.copy(errorMessage = null) }
    fun dismissStatus() = _uiState.update { it.copy(statusMessage = null) }

    fun dismissLowBatteryWarning() {
        pendingGuardedAction = null
        _uiState.update { it.copy(lowBatteryWarning = null) }
    }

    fun bypassLowBatteryAndRun() {
        val action = pendingGuardedAction
        pendingGuardedAction = null
        _uiState.update { it.copy(lowBatteryWarning = null) }
        action?.invoke()
    }

    private fun readLowBatteryPercentIfUnplugged(): Int? {
        val ctx = getApplication<Application>()
        return runCatching {
            val intent = ctx.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
            val scale = intent?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
            val status = intent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
            val isCharging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
                status == BatteryManager.BATTERY_STATUS_FULL
            if (level in 0..scale && scale > 0) {
                val pct = (level * 100) / scale
                if (!isCharging && pct < 15) pct else null
            } else null
        }.getOrNull()
    }

    fun refreshAllFilesAccess() {
        val granted = storage.hasAllFilesAccess()
        _uiState.update { it.copy(hasAllFilesAccess = granted) }
        // If user just granted Direct Storage Access while a SAF-staged file is loaded, upgrade it to direct zero-copy path!
        val cur = _uiState.value
        if (granted && !cur.isDirectFilePath && !cur.activeFileUri.isNullOrBlank()) {
            viewModelScope.launch {
                val resolved = withContext(Dispatchers.IO) {
                    runCatching { storage.tryResolveDirectReadableFile(Uri.parse(cur.activeFileUri)) }.getOrNull()
                }
                if (resolved != null && resolved.exists() && resolved.canWrite()) {
                    _uiState.update { s ->
                        if (s.activeFileUri == cur.activeFileUri) {
                            s.copy(
                                activeFilePath = resolved.absolutePath,
                                isDirectFilePath = true,
                                tracks = s.tracks.map { tr ->
                                    if (!tr.isExternal) tr.copy(sourcePath = resolved.absolutePath) else tr
                                }
                            )
                        } else s
                    }
                    refreshAvailableStorage()
                }
            }
        }
    }

    fun setLowBatteryGuardEnabled(enabled: Boolean) {
        prefs.edit().putBoolean("low_battery_guard", enabled).apply()
        _uiState.update { it.copy(lowBatteryGuardEnabled = enabled) }
    }

    fun updateAdvancedSettings(transform: (AdvancedMkvSettings) -> AdvancedMkvSettings) {
        val next = transform(_uiState.value.advancedSettings)
        saveAdvancedSettings(next)
        _uiState.update { it.copy(advancedSettings = next) }
    }

    fun setMuxWebmMode(enabled: Boolean) = _uiState.update { it.copy(muxWebmMode = enabled) }
    fun setMuxStripGlobalTags(enabled: Boolean) = _uiState.update { it.copy(muxStripGlobalTags = enabled) }
    fun setMuxStripTrackTags(enabled: Boolean) = _uiState.update { it.copy(muxStripTrackTags = enabled) }
    fun setMuxGenerateChaptersOnAppend(enabled: Boolean) = _uiState.update { it.copy(muxGenerateChaptersOnAppend = enabled) }
    fun updateCustomMuxCliArgs(raw: String) = _uiState.update { it.copy(customMuxCliArgs = raw) }
    fun updateCustomPropEditCliArgs(raw: String) = _uiState.update { it.copy(customPropEditCliArgs = raw) }
    fun updateSegmentUid(uid: String) = _uiState.update { it.copy(segmentUid = uid) }
    fun updatePrevSegmentUid(uid: String) = _uiState.update { it.copy(prevSegmentUid = uid) }
    fun updateNextSegmentUid(uid: String) = _uiState.update { it.copy(nextSegmentUid = uid) }
    fun setTrackStatsAction(action: TrackStatsAction) = _uiState.update { it.copy(trackStatsAction = action) }
    fun updateGlobalTagFields(transform: (GlobalTagFields) -> GlobalTagFields) =
        _uiState.update {
            it.copy(
                globalTagFields = transform(it.globalTagFields),
                removeTagsOnPropEdit = false
            )
        }

    private fun snapshotTrack(tr: EditableTrack) = TrackHeaderSnapshot(
        name = tr.name,
        language = tr.language,
        languageIetf = tr.languageIetf,
        defaultTrack = tr.defaultTrack,
        forcedTrack = tr.forcedTrack,
        trackEnabledFlag = tr.trackEnabledFlag,
        commentaryFlag = tr.commentaryFlag,
        hearingImpairedFlag = tr.hearingImpairedFlag,
        originalFlag = tr.originalFlag,
        visualImpairedFlag = tr.visualImpairedFlag,
        textDescriptionsFlag = tr.textDescriptionsFlag,
        displayDimensions = tr.displayDimensions,
        stereoMode = tr.stereoMode,
        cropLeft = tr.cropLeft,
        cropTop = tr.cropTop,
        cropRight = tr.cropRight,
        cropBottom = tr.cropBottom,
        colourMatrix = tr.colourMatrix,
        colourRange = tr.colourRange,
        colourTransfer = tr.colourTransfer,
        colourPrimaries = tr.colourPrimaries,
        maxCll = tr.maxCll,
        maxFall = tr.maxFall,
        maxLuminance = tr.maxLuminance,
        minLuminance = tr.minLuminance
    )

    private fun activeProtectedPaths(state: MkvStudioUiState): Set<String> = buildSet {
        addAll(inFlightProtectedPaths)
        state.activeFilePath?.let { add(it) }
        state.coverPreviewPath?.let { add(it) }
        state.tracks.forEach { add(it.sourcePath) }
        state.appendedFiles.forEach { add(it.path) }
        state.attachments.mapNotNull { it.localPath }.forEach { add(it) }
        state.propEditAttachmentOps.mapNotNull { it.localPath }.forEach { add(it) }
        pendingJobQueue.forEach { p -> addAll(p.tempFilesToProtect) }
        state.jobs.forEach { job ->
            val path = job.outputPath ?: return@forEach
            val isUnsavedOrActive = job.status == JobStatus.RUNNING ||
                job.status == JobStatus.QUEUED ||
                (job.status == JobStatus.COMPLETED && job.saveStatus != JobSaveStatus.SAVED)
            if (isUnsavedOrActive) add(path)
        }
    }

    private fun deletableJobOutputPaths(state: MkvStudioUiState): Set<String> = buildSet {
        state.jobs.forEach { job ->
            val path = job.outputPath ?: return@forEach
            val canDelete = job.saveStatus == JobSaveStatus.SAVED ||
                job.status == JobStatus.FAILED ||
                job.status == JobStatus.CANCELLED
            if (canDelete) add(path)
        }
    }

    fun refreshAvailableStorage() {
        viewModelScope.launch {
            val state = _uiState.value
            val (avail, cacheBytes) = withContext(Dispatchers.IO) {
                storage.getAvailableOutputSpaceBytes() to storage.getCacheUsageBytes(
                    keepPaths = activeProtectedPaths(state),
                    deletableOutputPaths = deletableJobOutputPaths(state)
                )
            }
            _uiState.update {
                it.copy(
                    availableStorageBytes = avail,
                    cacheUsageBytes = cacheBytes
                )
            }
        }
    }

    fun clearTemporaryCache() {
        viewModelScope.launch {
            val state = _uiState.value
            val protectedPaths = activeProtectedPaths(state)
            val deletableOutputs = deletableJobOutputPaths(state)
            val (freed, avail, remainingCache) = withContext(Dispatchers.IO) {
                val cleared = storage.clearUnnecessaryCaches(protectedPaths, deletableOutputs)
                val freeSpace = storage.getAvailableOutputSpaceBytes()
                val remCache = storage.getCacheUsageBytes(protectedPaths, deletableOutputs)
                Triple(cleared, freeSpace, remCache)
            }
            _uiState.update {
                it.copy(
                    availableStorageBytes = avail,
                    cacheUsageBytes = remainingCache,
                    statusMessage = if (freed > 0L) {
                        "Cleared \${formatCompactBytes(freed)} from cache"
                    } else {
                        "Cache is already clean"
                    }
                )
            }
        }
    }

    fun setThemeMode(mode: AppThemeMode) {
        prefs.edit().putString("theme_mode", mode.name).apply()
        _uiState.update { it.copy(themeMode = mode) }
    }

    fun setAccentPalette(palette: AppAccentPalette) {
        prefs.edit().putString("accent_palette", palette.name).apply()
        _uiState.update { it.copy(accentPalette = palette) }
    }

    fun setContrastLevel(level: AppContrastLevel) {
        prefs.edit().putString("contrast_level", level.name).apply()
        _uiState.update { it.copy(contrastLevel = level) }
    }

    fun setOverwriteOriginal(enabled: Boolean) {
        prefs.edit().putBoolean("overwrite_original", enabled).apply()
        _uiState.update { it.copy(overwriteOriginal = enabled) }
    }

    fun setHapticsEnabled(enabled: Boolean) {
        prefs.edit().putBoolean("haptics_enabled", enabled).apply()
        _uiState.update { it.copy(hapticsEnabled = enabled) }
    }

    fun openRecentFile(entry: RecentFileEntry) {
        runCatching { Uri.parse(entry.uriString) }
            .onSuccess { loadPrimaryContainer(it) }
            .onFailure {
                _uiState.update { it.copy(errorMessage = "Could not reopen \${entry.displayName}. Please open it again via the file picker.") }
            }
    }

    fun removeRecentFile(uriString: String) {
        val next = _uiState.value.recentFiles.filterNot { it.uriString == uriString }
        saveRecentFiles(next)
        _uiState.update { it.copy(recentFiles = next) }
    }

    fun clearFinishedJobs() {
        _uiState.update { state ->
            state.copy(
                jobs = state.jobs.filter { it.status == JobStatus.RUNNING || it.status == JobStatus.QUEUED },
                statusMessage = "Cleared finished jobs"
            )
        }
        refreshAvailableStorage()
    }

    private fun recordRecentFile(uriString: String, displayName: String, sizeBytes: Long, containerType: String) {
        val entry = RecentFileEntry(
            uriString = uriString,
            displayName = displayName,
            sizeBytes = sizeBytes,
            containerType = containerType
        )
        val next = (listOf(entry) + _uiState.value.recentFiles.filterNot { it.uriString == uriString }).take(5)
        saveRecentFiles(next)
        _uiState.update { it.copy(recentFiles = next) }
    }

    private fun canOverwriteActiveContainer(state: MkvStudioUiState = _uiState.value): Boolean {
        return state.activeFilePath != null &&
            state.isMatroskaContainer &&
            (state.isDirectFilePath || !state.activeFileUri.isNullOrBlank())
    }

    fun clearLoadedInput() {
        _uiState.update {
            it.copy(
                activeFilePath = null,
                activeFileUri = null,
                isDirectFilePath = false,
                coverPreviewPath = null,
                activeFileName = "No Matroska file loaded",
                containerType = "Matroska",
                isMatroskaContainer = true,
                fileSizeBytes = 0L,
                segmentTitle = "",
                dateUtc = "",
                segmentUid = "",
                prevSegmentUid = "",
                nextSegmentUid = "",
                originalSegmentTitle = "",
                originalDateUtc = "",
                originalSegmentUid = "",
                originalPrevSegmentUid = "",
                originalNextSegmentUid = "",
                originalTrackHeaders = emptyMap(),
                propEditAttachmentOps = emptyList(),
                trackStatsAction = TrackStatsAction.NONE,
                globalTagFields = GlobalTagFields(),
                originalGlobalTagFields = GlobalTagFields(),
                outputFileName = "output_muxed.mkv",
                muxingApp = "",
                writingApp = "",
                durationSeconds = 0L,
                globalTagsCount = 0,
                sourceChapterCount = 0,
                tracks = emptyList(),
                appendedFiles = emptyList(),
                attachments = emptyList(),
                chapters = emptyList(),
                chaptersModified = false,
                deleteAttachmentIds = emptySet(),
                removeChaptersOnPropEdit = false,
                removeTagsOnPropEdit = false,
                splitConfig = SplitConfig(),
                rawIdentifyJson = "",
                ebmlTreeDump = "",
                errorMessage = null,
                statusMessage = null
            )
        }
        viewModelScope.launch {
            val s = _uiState.value
            val protectedPaths = activeProtectedPaths(s)
            val deletableOutputs = deletableJobOutputPaths(s)
            val (avail, cacheBytes) = withContext(Dispatchers.IO) {
                storage.clearUnnecessaryCaches(protectedPaths, deletableOutputs)
                storage.getAvailableOutputSpaceBytes() to storage.getCacheUsageBytes(protectedPaths, deletableOutputs)
            }
            _uiState.update {
                it.copy(
                    availableStorageBytes = avail,
                    cacheUsageBytes = cacheBytes
                )
            }
        }
    }

    fun estimateMuxOutputBytes(state: MkvStudioUiState = _uiState.value): Long {
        val selectedTracks = state.tracks.filter { it.selectedForMux }
        if (selectedTracks.isEmpty()) return 0L

        val primarySelected = selectedTracks.filterNot { it.isExternal }
        val externalSelected = selectedTracks.filter { it.isExternal }

        val primaryBytes = when {
            primarySelected.isEmpty() -> 0L
            primarySelected.all { (it.sizeBytes ?: 0L) > 0L } -> primarySelected.sumOf { it.sizeBytes ?: 0L }
            else -> state.fileSizeBytes
        }

        val externalBytesBySource = externalSelected.groupBy { it.sourcePath }.entries.sumOf { (path, group) ->
            if (group.all { (it.sizeBytes ?: 0L) > 0L }) {
                group.sumOf { it.sizeBytes ?: 0L }
            } else {
                File(path).length().coerceAtLeast(0L)
            }
        }

        val attachmentBytes = state.attachments.filter { it.enabled }.sumOf { it.sizeBytes.coerceAtLeast(0L) }
        val appendedBytes = state.appendedFiles.sumOf { it.sizeBytes.coerceAtLeast(0L) }
        val isUnmodifiedContainer = externalSelected.isEmpty() &&
            state.appendedFiles.isEmpty() &&
            state.attachments.none { it.isExternal && it.enabled } &&
            state.attachments.none { !it.isExternal && !it.enabled } &&
            primarySelected.size == state.tracks.count { !it.isExternal } &&
            state.fileSizeBytes > 0L
        if (isUnmodifiedContainer) return state.fileSizeBytes
        val rawTotal = primaryBytes + externalBytesBySource + attachmentBytes + appendedBytes
        return if (rawTotal > 0L) (rawTotal * 1.02).toLong() else 0L
    }

    private fun formatCompactBytes(bytes: Long): String {
        val b = bytes.coerceAtLeast(0L)
        return when {
            b >= 1_073_741_824L -> String.format("%.2f GB", b / 1_073_741_824.0)
            b >= 1_048_576L -> String.format("%.1f MB", b / 1_048_576.0)
            b >= 1_024L -> String.format("%.0f KB", b / 1_024.0)
            else -> "$b B"
        }
    }

    fun loadPrimaryContainer(uri: Uri) {
        loadContainerJob?.cancel()
        loadContainerJob = viewModelScope.launch {
            val meta = withContext(Dispatchers.IO) { storage.queryMeta(uri) }
            _uiState.update {
                it.copy(
                    isLoadingFile = true,
                    loadProgress = 0,
                    errorMessage = null,
                    statusMessage = "Importing \${meta.displayName}..."
                )
            }

            var stagedPath: String? = null
            runCatching {
                val staged = storage.stageInputUri(
                    uri = uri,
                    isPrimaryContainer = true,
                    onProgress = { pct ->
                        _uiState.update {
                            it.copy(
                                loadProgress = pct,
                                statusMessage = if (pct < 100) {
                                    "Importing \${meta.displayName} ($pct%)..."
                                } else {
                                    "Inspecting tracks with mkvmerge..."
                                }
                            )
                        }
                    }
                )
                stagedPath = staged.file.absolutePath
                inFlightProtectedPaths.add(staged.file.absolutePath)

                _uiState.update {
                    it.copy(loadProgress = null, statusMessage = "Inspecting tracks with mkvmerge...")
                }

                val identified = runner.identifyContainer(staged.file.absolutePath).getOrThrow()
                val info = identified.parsed
                val baseName = staged.displayName.substringBeforeLast('.')
                val cType = info.container.type.ifBlank { "Matroska" }
                val isMkv = cType.contains("Matroska", ignoreCase = true) ||
                    cType.contains("WebM", ignoreCase = true)

                val durSec = ((info.container.properties.duration ?: 0.0) / 1_000_000_000.0).toLong()
                val rawTracks = info.tracks.mapIndexed { idx, t ->
                    val normalizedType = MkvCommandBuilder.normalizeTrackType(
                        probedType = t.type,
                        codec = t.codec,
                        codecId = t.properties.codecId,
                        extension = staged.displayName.substringAfterLast('.', ""),
                        preferredType = null
                    )
                    val (resolvedSize, isEst) = resolveInitialTrackSize(t.properties, durSec)
                    EditableTrack(
                        id = t.id,
                        sourceTrackId = t.id,
                        trackNumber = t.properties.number ?: (idx + 1),
                        sourcePath = staged.file.absolutePath,
                        sourceLabel = staged.displayName,
                        isExternal = false,
                        type = normalizedType,
                        codec = t.codec.ifBlank { t.properties.codecId.ifBlank { normalizedType.uppercase() } },
                        codecId = t.properties.codecId,
                        name = t.properties.trackName.orEmpty(),
                        language = t.properties.language.ifBlank { "und" },
                        languageIetf = t.properties.languageIetf.orEmpty(),
                        selectedForMux = true,
                        defaultTrack = t.properties.defaultTrack,
                        forcedTrack = t.properties.forcedTrack,
                        trackEnabledFlag = t.properties.enabledTrack,
                        commentaryFlag = t.properties.flagCommentary,
                        hearingImpairedFlag = t.properties.flagHearingImpaired,
                        originalFlag = t.properties.flagOriginal,
                        visualImpairedFlag = t.properties.flagVisualImpaired,
                        textDescriptionsFlag = t.properties.flagTextDescriptions,
                        pixelDimensions = t.properties.pixelDimensions,
                        displayDimensions = t.properties.displayDimensions ?: t.properties.pixelDimensions,
                        stereoMode = t.properties.stereoMode,
                        audioChannels = t.properties.audioChannels,
                        audioSamplingFrequency = t.properties.audioSamplingFrequency?.toInt(),
                        sizeBytes = resolvedSize,
                        isSizeEstimated = isEst
                    )
                }

                val attachmentBytesTotal = info.attachments.sumOf { it.size.coerceAtLeast(0L) }
                val (tracks, hadImplausibleTagSizes) = sanitizeTrackSizesAgainstFile(
                    tracks = rawTracks,
                    fileSizeBytes = staged.sizeBytes,
                    attachmentsBytes = attachmentBytesTotal
                )

                val attachments = info.attachments.map { a ->
                    EditableAttachment(
                        id = a.id,
                        fileName = a.fileName.ifBlank { "attachment_\${a.id}" },
                        contentType = a.contentType,
                        description = a.description,
                        sizeBytes = a.size
                    )
                }

                val tagsCount = info.globalTags.sumOf { it.numEntries }
                val chCount = info.chapters.sumOf { it.numEntries }

                val segTitleVal = info.container.properties.title.orEmpty()
                val dateUtcVal = MkvCommandBuilder.sanitizeIsoDate(info.container.properties.dateUtc)
                    ?: info.container.properties.dateUtc.orEmpty()
                val segUidVal = info.container.properties.segmentUid.orEmpty()
                val prevUidVal = info.container.properties.prevSegmentUid.orEmpty()
                val nextUidVal = info.container.properties.nextSegmentUid.orEmpty()
                val origHeadersMap = tracks.associate { tr -> tr.id to snapshotTrack(tr) }

                _uiState.update {
                    it.copy(
                        activeFilePath = staged.file.absolutePath,
                        activeFileUri = uri.toString(),
                        isDirectFilePath = staged.isDirectPath,
                        hasAllFilesAccess = storage.hasAllFilesAccess(),
                        coverPreviewPath = null,
                        activeFileName = staged.displayName,
                        containerType = cType,
                        isMatroskaContainer = isMkv,
                        fileSizeBytes = staged.sizeBytes,
                        availableStorageBytes = storage.getAvailableOutputSpaceBytes(),
                        segmentTitle = segTitleVal,
                        dateUtc = dateUtcVal,
                        segmentUid = segUidVal,
                        prevSegmentUid = prevUidVal,
                        nextSegmentUid = nextUidVal,
                        originalSegmentTitle = segTitleVal,
                        originalDateUtc = dateUtcVal,
                        originalSegmentUid = segUidVal,
                        originalPrevSegmentUid = prevUidVal,
                        originalNextSegmentUid = nextUidVal,
                        originalTrackHeaders = origHeadersMap,
                        propEditAttachmentOps = emptyList(),
                        trackStatsAction = TrackStatsAction.NONE,
                        globalTagFields = GlobalTagFields(),
                        originalGlobalTagFields = GlobalTagFields(),
                        outputFileName = "\${baseName}_muxed.mkv",
                        muxingApp = info.container.properties.muxingApplication.orEmpty(),
                        writingApp = info.container.properties.writingApplication.orEmpty(),
                        durationSeconds = durSec,
                        globalTagsCount = tagsCount,
                        sourceChapterCount = chCount,
                        tracks = tracks,
                        appendedFiles = emptyList(),
                        attachments = attachments,
                        chapters = emptyList(),
                        chaptersModified = false,
                        deleteAttachmentIds = emptySet(),
                        removeChaptersOnPropEdit = false,
                        removeTagsOnPropEdit = false,
                        rawIdentifyJson = identified.rawJson,
                        ebmlTreeDump = if (isMkv) "Loading EBML header tree..." else "EBML tree is only available for Matroska / WebM containers (current: $cType).",
                        isLoadingFile = false,
                        loadProgress = null,
                        errorMessage = null,
                        statusMessage = null
                    )
                }

                recordRecentFile(uri.toString(), staged.displayName, staged.sizeBytes, cType)

                // Prune any orphaned staging files from previously loaded containers
                launch {
                    val s = _uiState.value
                    val protectedPaths = activeProtectedPaths(s)
                    val deletableOutputs = deletableJobOutputPaths(s)
                    val (avail, cacheBytes) = withContext(Dispatchers.IO) {
                        storage.clearUnnecessaryCaches(protectedPaths, emptySet())
                        storage.getAvailableOutputSpaceBytes() to storage.getCacheUsageBytes(protectedPaths, deletableOutputs)
                    }
                    _uiState.update { it.copy(availableStorageBytes = avail, cacheUsageBytes = cacheBytes) }
                }

                // Auto-measure exact stream sizes when instant (MP4 stsz), file <= 256 MB,
                // or header tags contained implausible sizes (e.g. stale BPS/NUMBER_OF_BYTES from a re-encode).
                val canAutoScanSizes = !isMkv || hadImplausibleTagSizes || staged.sizeBytes <= 256L * 1024L * 1024L
                if (canAutoScanSizes && tracks.any { it.sizeBytes == null || it.isSizeEstimated }) {
                    calculateTrackSizesForSource(
                        sourcePath = staged.file.absolutePath,
                        isMatroskaHint = isMkv,
                        silent = true
                    )
                }

                // Load EBML tree, embedded cover preview, and existing chapters asynchronously
                if (isMkv) {
                    val embeddedCover = attachments.firstOrNull { att ->
                        att.contentType.startsWith("image/", ignoreCase = true) ||
                            att.fileName.startsWith("cover.", ignoreCase = true)
                    }
                    if (embeddedCover != null) {
                        launch {
                            val previewFile = File(storage.stagingDir, "cover_preview_\${System.currentTimeMillis()}_\${embeddedCover.id}.img")
                            runner.extractAttachmentToFile(staged.file.absolutePath, embeddedCover.id, previewFile)
                                .onSuccess { extracted ->
                                    _uiState.update { s ->
                                        if (s.activeFilePath == staged.file.absolutePath && s.coverPreviewPath == null) {
                                            s.copy(coverPreviewPath = extracted.absolutePath)
                                        } else s
                                    }
                                }
                        }
                    }
                    launch {
                        val ebml = runner.inspectEbmlTree(staged.file.absolutePath, maxLines = 140)
                            .getOrElse { "mkvinfo preview unavailable: \${it.message}" }
                        _uiState.update { it.copy(ebmlTreeDump = ebml) }
                    }
                    if (chCount > 0) {
                        launch {
                            val chFile = File(storage.stagingDir, "loaded_chapters_\${System.currentTimeMillis()}.xml")
                            val xml = runner.extractChaptersXml(staged.file.absolutePath, chFile)
                                .getOrDefault("")
                            val parsedChapters = MkvCommandBuilder.parseChaptersXml(xml)
                            if (parsedChapters.isNotEmpty()) {
                                _uiState.update { s ->
                                    if (!s.chaptersModified && s.activeFilePath == staged.file.absolutePath) {
                                        s.copy(chapters = parsedChapters)
                                    } else s
                                }
                            }
                        }
                    }
                    if (tagsCount > 0) {
                        launch {
                            val tagFile = File(storage.stagingDir, "loaded_tags_\${System.currentTimeMillis()}.xml")
                            val xml = runner.extractGlobalTagsXml(staged.file.absolutePath, tagFile)
                                .getOrDefault("")
                            val parsedTags = MkvCommandBuilder.parseGlobalTagsXml(xml)
                            if (parsedTags.hasAnyContent()) {
                                _uiState.update { s ->
                                    if (s.activeFilePath == staged.file.absolutePath && s.globalTagFields == s.originalGlobalTagFields) {
                                        s.copy(
                                            globalTagFields = parsedTags,
                                            originalGlobalTagFields = parsedTags
                                        )
                                    } else s
                                }
                            }
                        }
                    }
                }
                stagedPath?.let { inFlightProtectedPaths.remove(it) }
            }.onFailure { err ->
                stagedPath?.let { inFlightProtectedPaths.remove(it) }
                if (err is CancellationException) return@onFailure
                _uiState.update {
                    it.copy(
                        isLoadingFile = false,
                        loadProgress = null,
                        statusMessage = null,
                        errorMessage = err.message ?: "Failed to open Matroska file"
                    )
                }
            }
        }
    }

    fun addExternalTrack(uri: Uri, preferredType: String? = null) {
        viewModelScope.launch {
            val meta = storage.queryMeta(uri)
            _uiState.update {
                it.copy(
                    isLoadingFile = true,
                    loadProgress = 0,
                    errorMessage = null,
                    statusMessage = "Adding \${meta.displayName}..."
                )
            }
            runCatching {
                val staged = storage.stageInputUri(
                    uri = uri,
                    isPrimaryContainer = false,
                    onProgress = { pct -> _uiState.update { it.copy(loadProgress = pct) } }
                )

                val ext = staged.displayName.substringAfterLast('.', "").lowercase()
                val probed = runner.identifyContainer(staged.file.absolutePath).getOrNull()?.parsed
                val probedTracks = probed?.tracks.orEmpty()

                val baseNextId = (_uiState.value.tracks.maxOfOrNull { it.id } ?: -1) + 1
                val addedTracks = mutableListOf<EditableTrack>()

                if (probedTracks.isNotEmpty()) {
                    // Normalize every probed track so EAC3 / AC3 / DTS / FLAC are ALWAYS "audio"
                    val normalizedPairs = probedTracks.map { t ->
                        val normType = MkvCommandBuilder.normalizeTrackType(
                            probedType = t.type,
                            codec = t.codec,
                            codecId = t.properties.codecId,
                            extension = ext,
                            preferredType = preferredType
                        )
                        t to normType
                    }
                    // If user clicked + Audio or + Subtitle on a multi-track container, prefer matching tracks
                    val selectedPairs = if (preferredType != null && normalizedPairs.size > 1) {
                        normalizedPairs.filter { it.second == preferredType }.ifEmpty { normalizedPairs }
                    } else {
                        normalizedPairs
                    }

                    val extDurSec = ((probed?.container?.properties?.duration ?: 0.0) / 1_000_000_000.0).toLong()
                    selectedPairs.forEachIndexed { offset, (t, normType) ->
                        val (fallbackCodec, fallbackCodecId) = MkvCommandBuilder.inferCodecLabel(ext)
                        val (tagSize, tagEst) = resolveInitialTrackSize(t.properties, extDurSec)
                        val finalSize = when {
                            tagSize != null -> tagSize
                            probedTracks.size == 1 && staged.sizeBytes > 0L -> staged.sizeBytes
                            else -> null
                        }
                        addedTracks += EditableTrack(
                            id = baseNextId + offset,
                            sourceTrackId = t.id,
                            trackNumber = t.properties.number ?: (offset + 1),
                            sourcePath = staged.file.absolutePath,
                            sourceLabel = staged.displayName,
                            isExternal = true,
                            type = normType,
                            codec = t.codec.ifBlank { fallbackCodec },
                            codecId = t.properties.codecId.ifBlank { fallbackCodecId },
                            name = t.properties.trackName?.ifBlank { null }
                                ?: staged.displayName.substringBeforeLast('.'),
                            language = t.properties.language.ifBlank { "und" },
                            selectedForMux = true,
                            defaultTrack = false,
                            forcedTrack = t.properties.forcedTrack,
                            trackEnabledFlag = true,
                            commentaryFlag = t.properties.flagCommentary,
                            hearingImpairedFlag = t.properties.flagHearingImpaired,
                            pixelDimensions = t.properties.pixelDimensions,
                            displayDimensions = t.properties.displayDimensions ?: t.properties.pixelDimensions,
                            audioChannels = t.properties.audioChannels,
                            audioSamplingFrequency = t.properties.audioSamplingFrequency?.toInt(),
                            sizeBytes = finalSize,
                            isSizeEstimated = if (tagSize != null) tagEst else false
                        )
                    }
                } else {
                    val normType = MkvCommandBuilder.normalizeTrackType(
                        probedType = null,
                        codec = null,
                        codecId = null,
                        extension = ext,
                        preferredType = preferredType
                    )
                    val (codecLabel, codecId) = MkvCommandBuilder.inferCodecLabel(ext)
                    addedTracks += EditableTrack(
                        id = baseNextId,
                        sourceTrackId = 0,
                        trackNumber = 1,
                        sourcePath = staged.file.absolutePath,
                        sourceLabel = staged.displayName,
                        isExternal = true,
                        type = normType,
                        codec = codecLabel,
                        codecId = codecId,
                        name = staged.displayName.substringBeforeLast('.'),
                        language = "eng",
                        selectedForMux = true,
                        sizeBytes = staged.sizeBytes.takeIf { it > 0L },
                        isSizeEstimated = false
                    )
                }

                _uiState.update {
                    it.copy(
                        tracks = it.tracks + addedTracks,
                        isLoadingFile = false,
                        loadProgress = null,
                        statusMessage = "Added \${addedTracks.size} \${addedTracks.first().type} track(s): \${staged.displayName}"
                    )
                }

                // Automatically measure individual stream sizes when fast (non-MKV or <= 150 MB)
                if (addedTracks.any { it.sizeBytes == null || it.isSizeEstimated }) {
                    val extType = probed?.container?.type.orEmpty()
                    val isExtMkv = extType.contains("Matroska", ignoreCase = true) ||
                        extType.contains("WebM", ignoreCase = true) ||
                        ext in setOf("mkv", "mka", "mks", "webm")
                    if (!isExtMkv || staged.sizeBytes <= 150L * 1024L * 1024L) {
                        calculateTrackSizesForSource(
                            sourcePath = staged.file.absolutePath,
                            isMatroskaHint = isExtMkv,
                            silent = true
                        )
                    }
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        isLoadingFile = false,
                        loadProgress = null,
                        errorMessage = "Could not add track: \${err.message}"
                    )
                }
            }
        }
    }

    fun removeTrack(index: Int) {
        _uiState.update { state ->
            if (index !in state.tracks.indices) return@update state
            val list = state.tracks.toMutableList()
            list.removeAt(index)
            state.copy(tracks = list)
        }
    }

    fun removeTrackById(trackId: Int) {
        _uiState.update { state ->
            state.copy(tracks = state.tracks.filterNot { it.id == trackId })
        }
    }

    fun updateTrackById(trackId: Int, transform: (EditableTrack) -> EditableTrack) {
        _uiState.update { state ->
            state.copy(tracks = state.tracks.map { if (it.id == trackId) transform(it) else it })
        }
    }

    fun moveTrackById(trackId: Int, delta: Int) {
        _uiState.update { state ->
            val idx = state.tracks.indexOfFirst { it.id == trackId }
            val target = idx + delta
            if (idx !in state.tracks.indices || target !in state.tracks.indices) return@update state
            val list = state.tracks.toMutableList()
            val item = list.removeAt(idx)
            list.add(target, item)
            state.copy(tracks = list)
        }
    }

    fun reorderTrackById(fromTrackId: Int, toTrackId: Int) {
        if (fromTrackId == toTrackId) return
        _uiState.update { state ->
            val fromIdx = state.tracks.indexOfFirst { it.id == fromTrackId }
            val toIdx = state.tracks.indexOfFirst { it.id == toTrackId }
            if (fromIdx !in state.tracks.indices || toIdx !in state.tracks.indices || fromIdx == toIdx) return@update state
            val list = state.tracks.toMutableList()
            val item = list.removeAt(fromIdx)
            list.add(toIdx, item)
            state.copy(tracks = list)
        }
    }

    fun setTrackOrder(orderedIds: List<Int>) {
        if (orderedIds.isEmpty()) return
        _uiState.update { state ->
            val byId = state.tracks.associateBy { it.id }
            val reordered = orderedIds.mapNotNull { byId[it] }
            val remaining = state.tracks.filterNot { it.id in orderedIds }
            val combined = reordered + remaining
            if (combined.size != state.tracks.size) return@update state
            state.copy(tracks = combined)
        }
    }

    fun bulkSetTrackSelection(filterType: String?, selected: Boolean) {
        _uiState.update { state ->
            state.copy(
                tracks = state.tracks.map { t ->
                    if (filterType == null || t.type == filterType) {
                        t.copy(selectedForMux = selected)
                    } else t
                }
            )
        }
    }

    fun keepDefaultTracksOnly(filterType: String?) {
        _uiState.update { state ->
            state.copy(
                tracks = state.tracks.map { t ->
                    if (filterType == null || t.type == filterType) {
                        t.copy(selectedForMux = t.defaultTrack || t.type == "video")
                    } else t
                }
            )
        }
    }

    fun appendContainerFile(uri: Uri) {
        viewModelScope.launch {
            val meta = storage.queryMeta(uri)
            _uiState.update {
                it.copy(
                    isLoadingFile = true,
                    loadProgress = 0,
                    errorMessage = null,
                    statusMessage = "Appending \${meta.displayName}..."
                )
            }
            runCatching {
                val staged = storage.stageInputUri(
                    uri = uri,
                    isPrimaryContainer = false,
                    onProgress = { pct -> _uiState.update { it.copy(loadProgress = pct) } }
                )
                val appended = AppendedFile(
                    id = UUID.randomUUID().toString(),
                    path = staged.file.absolutePath,
                    displayName = staged.displayName,
                    sizeBytes = staged.sizeBytes
                )
                _uiState.update {
                    it.copy(
                        appendedFiles = it.appendedFiles + appended,
                        availableStorageBytes = storage.getAvailableOutputSpaceBytes(),
                        isLoadingFile = false,
                        loadProgress = null,
                        statusMessage = "Appended part: \${staged.displayName}"
                    )
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        isLoadingFile = false,
                        loadProgress = null,
                        errorMessage = "Could not append file: \${err.message}"
                    )
                }
            }
        }
    }

    fun removeAppendedFile(id: String) {
        _uiState.update { state ->
            state.copy(appendedFiles = state.appendedFiles.filterNot { it.id == id })
        }
    }

    fun moveAppendedFile(index: Int, delta: Int) {
        _uiState.update { state ->
            val target = index + delta
            if (index !in state.appendedFiles.indices || target !in state.appendedFiles.indices) return@update state
            val list = state.appendedFiles.toMutableList()
            val item = list.removeAt(index)
            list.add(target, item)
            state.copy(appendedFiles = list)
        }
    }

    fun reorderAppendedFile(fromId: String, toId: String) {
        if (fromId == toId) return
        _uiState.update { state ->
            val fromIdx = state.appendedFiles.indexOfFirst { it.id == fromId }
            val toIdx = state.appendedFiles.indexOfFirst { it.id == toId }
            if (fromIdx !in state.appendedFiles.indices || toIdx !in state.appendedFiles.indices || fromIdx == toIdx) return@update state
            val list = state.appendedFiles.toMutableList()
            val item = list.removeAt(fromIdx)
            list.add(toIdx, item)
            state.copy(appendedFiles = list)
        }
    }

    fun addExternalAttachment(uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val nextId = (_uiState.value.attachments.maxOfOrNull { it.id } ?: 0) + 1
                val mime = when (staged.displayName.substringAfterLast('.', "").lowercase()) {
                    "ttf" -> "application/x-truetype-font"
                    "otf" -> "application/vnd.ms-opentype"
                    "woff" -> "font/woff"
                    "woff2" -> "font/woff2"
                    "jpg", "jpeg" -> "image/jpeg"
                    "png" -> "image/png"
                    "webp" -> "image/webp"
                    else -> "application/octet-stream"
                }
                val newAtt = EditableAttachment(
                    id = nextId,
                    fileName = staged.displayName,
                    contentType = mime,
                    description = "External attachment",
                    sizeBytes = staged.sizeBytes,
                    localPath = staged.file.absolutePath,
                    isExternal = true
                )
                _uiState.update {
                    it.copy(
                        attachments = it.attachments + newAtt,
                        statusMessage = "Attached \${staged.displayName}"
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not attach file: \${err.message}") }
            }
        }
    }

    fun addCoverArt(uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val rawExt = staged.displayName.substringAfterLast('.', "").lowercase()
                val (canonicalExt, mime) = when (rawExt) {
                    "png" -> "png" to "image/png"
                    "webp" -> "webp" to "image/webp"
                    else -> "jpg" to "image/jpeg"
                }
                val coverName = "cover.$canonicalExt"
                val nextId = (_uiState.value.attachments.maxOfOrNull { it.id } ?: 0) + 1
                val coverAtt = EditableAttachment(
                    id = nextId,
                    fileName = coverName,
                    contentType = mime,
                    description = "Cover Art",
                    sizeBytes = staged.sizeBytes,
                    localPath = staged.file.absolutePath,
                    enabled = true,
                    isExternal = true
                )
                _uiState.update { state ->
                    val withoutOldExternalCover = state.attachments.filterNot {
                        it.isExternal && it.fileName.startsWith("cover.", ignoreCase = true)
                    }
                    state.copy(
                        attachments = listOf(coverAtt) + withoutOldExternalCover,
                        coverPreviewPath = staged.file.absolutePath,
                        statusMessage = "Added cover art: $coverName"
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not attach cover art: \${err.message}") }
            }
        }
    }

    fun removeAttachment(id: Int) {
        _uiState.update { state ->
            val removed = state.attachments.firstOrNull { it.id == id }
            val nextAttachments = state.attachments.filterNot { it.id == id }
            val nextPreview = if (removed?.localPath != null && removed.localPath == state.coverPreviewPath) {
                nextAttachments.firstOrNull {
                    it.localPath != null && (it.contentType.startsWith("image/", true) || it.fileName.startsWith("cover.", true))
                }?.localPath
            } else {
                state.coverPreviewPath
            }
            state.copy(attachments = nextAttachments, coverPreviewPath = nextPreview)
        }
        viewModelScope.launch {
            val s = _uiState.value
            val protectedPaths = activeProtectedPaths(s)
            val deletableOutputs = deletableJobOutputPaths(s)
            val (avail, cacheBytes) = withContext(Dispatchers.IO) {
                storage.clearUnnecessaryCaches(protectedPaths, emptySet())
                storage.getAvailableOutputSpaceBytes() to storage.getCacheUsageBytes(protectedPaths, deletableOutputs)
            }
            _uiState.update { it.copy(availableStorageBytes = avail, cacheUsageBytes = cacheBytes) }
        }
    }

    fun toggleAttachment(id: Int) {
        _uiState.update { state ->
            state.copy(
                attachments = state.attachments.map { a ->
                    if (a.id == id) a.copy(enabled = !a.enabled) else a
                }
            )
        }
    }

    fun toggleDeleteAttachmentOnPropEdit(id: Int) {
        _uiState.update { state ->
            val next = if (id in state.deleteAttachmentIds) {
                state.deleteAttachmentIds - id
            } else {
                state.deleteAttachmentIds + id
            }
            state.copy(deleteAttachmentIds = next)
        }
    }

    fun toggleRemoveChaptersOnPropEdit() =
        _uiState.update { it.copy(removeChaptersOnPropEdit = !it.removeChaptersOnPropEdit) }

    fun toggleRemoveTagsOnPropEdit() =
        _uiState.update { it.copy(removeTagsOnPropEdit = !it.removeTagsOnPropEdit) }

    fun updateSegmentTitle(title: String) = _uiState.update { it.copy(segmentTitle = title) }
    fun updateDateUtc(dateUtc: String) = _uiState.update { it.copy(dateUtc = dateUtc) }
    fun updateOutputFileName(name: String) = _uiState.update { it.copy(outputFileName = name) }
    fun updateSplitConfig(split: SplitConfig) = _uiState.update { it.copy(splitConfig = split) }

    fun updateTrack(index: Int, transform: (EditableTrack) -> EditableTrack) {
        _uiState.update { state ->
            val list = state.tracks.toMutableList()
            if (index in list.indices) list[index] = transform(list[index])
            state.copy(tracks = list)
        }
    }

    fun moveTrack(index: Int, delta: Int) {
        _uiState.update { state ->
            val target = index + delta
            if (index !in state.tracks.indices || target !in state.tracks.indices) return@update state
            val list = state.tracks.toMutableList()
            val item = list.removeAt(index)
            list.add(target, item)
            state.copy(tracks = list)
        }
    }

    private fun sanitizeTrackSizesAgainstFile(
        tracks: List<EditableTrack>,
        fileSizeBytes: Long,
        attachmentsBytes: Long = 0L
    ): Pair<List<EditableTrack>, Boolean> {
        if (fileSizeBytes <= 0L || tracks.isEmpty()) return tracks to false
        val maxPlausible = (fileSizeBytes - attachmentsBytes.coerceAtLeast(0L))
            .coerceAtLeast(fileSizeBytes / 2L)
            .coerceAtLeast(1L) * 105L / 100L
        val totalKnown = tracks.sumOf { (it.sizeBytes ?: 0L).coerceAtLeast(0L) }
        val anyTooBig = tracks.any { (it.sizeBytes ?: 0L) > maxPlausible }
        if (!anyTooBig && totalKnown <= maxPlausible) return tracks to false

        var sanitized = tracks.map { t ->
            val sz = t.sizeBytes ?: 0L
            when {
                sz > maxPlausible -> t.copy(sizeBytes = null, isSizeEstimated = false)
                sz > 0L && totalKnown > maxPlausible -> t.copy(isSizeEstimated = true)
                else -> t
            }
        }
        // If only 1 track was cleared and the remaining known sizes fit inside the file, show a sane residual estimate immediately
        val unknown = sanitized.filter { it.sizeBytes == null || it.sizeBytes <= 0L }
        if (unknown.size == 1) {
            val knownSum = sanitized.sumOf { (it.sizeBytes ?: 0L).coerceAtLeast(0L) }
            val remainder = fileSizeBytes - knownSum - attachmentsBytes.coerceAtLeast(0L)
            if (remainder > 0L) {
                val missingId = unknown.first().id
                sanitized = sanitized.map { t ->
                    if (t.id == missingId) t.copy(sizeBytes = remainder, isSizeEstimated = true) else t
                }
            }
        }
        return sanitized to true
    }

    private fun resolveInitialTrackSize(
        props: MkvTrackProperties,
        containerDurationSec: Long
    ): Pair<Long?, Boolean> {
        val exactBytes = props.tagNumberOfBytes?.content?.trim()?.toLongOrNull()
        if (exactBytes != null && exactBytes > 0L) {
            return exactBytes to false
        }
        val bps = props.tagBps?.content?.trim()?.toLongOrNull()
        if (bps != null && bps > 0L) {
            val durSec = parseTagDurationSec(props.tagDuration?.content) ?: containerDurationSec
            if (durSec > 0L) {
                return ((bps * durSec) / 8L) to true
            }
        }
        return null to false
    }

    private fun parseTagDurationSec(raw: String?): Long? {
        val s = raw?.trim().orEmpty()
        if (s.isEmpty()) return null
        val parts = s.substringBefore('.').split(':')
        if (parts.size != 3) return null
        val h = parts[0].toLongOrNull() ?: return null
        val m = parts[1].toLongOrNull() ?: return null
        val sec = parts[2].toLongOrNull() ?: return null
        return (h * 3600L + m * 60L + sec).takeIf { it > 0L }
    }

    fun calculateTrackSize(trackId: Int) {
        val state = _uiState.value
        val target = state.tracks.firstOrNull { it.id == trackId } ?: return
        if (target.isCalculatingSize) return
        val isMkv = (!target.isExternal && state.isMatroskaContainer) ||
            target.sourceLabel.substringAfterLast('.', "").lowercase() in setOf("mkv", "mka", "mks", "webm")
        calculateTrackSizesForSource(
            sourcePath = target.sourcePath,
            isMatroskaHint = isMkv,
            silent = false
        )
    }

    private fun calculateTrackSizesForSource(
        sourcePath: String,
        isMatroskaHint: Boolean,
        silent: Boolean
    ) {
        val state = _uiState.value
        val sourceTracks = state.tracks.filter { it.sourcePath == sourcePath }
        if (sourceTracks.isEmpty()) return
        if (sourceTracks.any { it.isCalculatingSize }) return

        // Instant fast path for single-track files (raw audio/subtitles or single-stream containers)
        if (sourceTracks.size == 1) {
            val len = File(sourcePath).length()
            if (len > 0L) {
                _uiState.update { s ->
                    s.copy(
                        tracks = s.tracks.map { t ->
                            if (t.sourcePath == sourcePath) {
                                t.copy(sizeBytes = len, isSizeEstimated = false, isCalculatingSize = false)
                            } else t
                        }
                    )
                }
                return
            }
        }

        _uiState.update { s ->
            s.copy(
                tracks = s.tracks.map { t ->
                    if (t.sourcePath == sourcePath && (t.sizeBytes == null || t.isSizeEstimated)) {
                        t.copy(isCalculatingSize = true)
                    } else t
                }
            )
        }

        viewModelScope.launch {
            val result = runner.calculateTrackSizes(sourcePath, isMatroskaHint)
            result.onSuccess { scan ->
                _uiState.update { s ->
                    val sameSource = s.tracks.filter { it.sourcePath == sourcePath }
                    val orderIdxById = HashMap<Int, Int>()
                    val typeIdxById = HashMap<Int, Int>()
                    val typeCounters = HashMap<String, Int>()
                    sameSource.forEachIndexed { idx, tr ->
                        orderIdxById[tr.id] = idx
                        val tIdx = typeCounters[tr.type] ?: 0
                        typeIdxById[tr.id] = tIdx
                        typeCounters[tr.type] = tIdx + 1
                    }

                    // Apply scanned sizes from mkvinfo -s / MP4 stsz / Android MediaExtractor
                    var updatedTracks = s.tracks.map { t ->
                        if (t.sourcePath != sourcePath) return@map t
                        val orderIdx = orderIdxById[t.id] ?: -1
                        val typeIdx = typeIdxById[t.id] ?: -1
                        val measured = scan.byTrackNumber[t.trackNumber]?.takeIf { it > 0L }
                            ?: scan.byTrackNumber[t.sourceTrackId]?.takeIf { it > 0L }
                            ?: scan.byTrackNumber[t.sourceTrackId + 1]?.takeIf { it > 0L }
                            ?: scan.byTypeOrder[t.type]?.getOrNull(typeIdx)?.takeIf { it > 0L }
                            ?: scan.byOrder.getOrNull(orderIdx)?.takeIf { it > 0L }

                        if (measured != null) {
                            t.copy(
                                sizeBytes = measured,
                                isSizeEstimated = scan.isEstimated,
                                isCalculatingSize = false
                            )
                        } else {
                            t.copy(isCalculatingSize = false)
                        }
                    }

                    // Residual fallback: if only 1 track in this file still lacks a size, compute remainder
                    val updatedSource = updatedTracks.filter { it.sourcePath == sourcePath }
                    val fileLen = File(sourcePath).length()
                    val attSum = if (sourcePath == s.activeFilePath) {
                        s.attachments.filterNot { it.isExternal }.sumOf { it.sizeBytes.coerceAtLeast(0L) }
                    } else 0L
                    val unknownTracks = updatedSource.filter { it.sizeBytes == null || it.sizeBytes <= 0L }
                    if (unknownTracks.size == 1) {
                        val knownSum = updatedSource.sumOf { (it.sizeBytes ?: 0L).coerceAtLeast(0L) }
                        val remainder = fileLen - knownSum - attSum
                        if (remainder > 0L) {
                            val missingId = unknownTracks.first().id
                            updatedTracks = updatedTracks.map { t ->
                                if (t.id == missingId) {
                                    t.copy(sizeBytes = remainder, isSizeEstimated = true, isCalculatingSize = false)
                                } else t
                            }
                        }
                    }

                    // Final guard: ensure no stale tag size survives if it exceeds the actual file size on disk
                    val sanitizedSource = sanitizeTrackSizesAgainstFile(
                        tracks = updatedTracks.filter { it.sourcePath == sourcePath },
                        fileSizeBytes = fileLen,
                        attachmentsBytes = attSum
                    ).first.associateBy { it.id }
                    updatedTracks = updatedTracks.map { t ->
                        if (t.sourcePath == sourcePath) sanitizedSource[t.id] ?: t else t
                    }

                    s.copy(tracks = updatedTracks)
                }
            }.onFailure { err ->
                _uiState.update { s ->
                    s.copy(
                        tracks = s.tracks.map { t ->
                            if (t.sourcePath == sourcePath) t.copy(isCalculatingSize = false) else t
                        },
                        errorMessage = if (silent) s.errorMessage else "Track size scan failed: \${err.message ?: "Unknown error"}"
                    )
                }
            }
        }
    }

    private fun nextUniqueChapterUid(existing: List<EditableChapter>): Long {
        val used = existing.mapTo(HashSet()) { it.uid }
        var uid = chapterUidCounter.incrementAndGet()
        while (uid in used) {
            uid = chapterUidCounter.incrementAndGet()
        }
        return uid
    }

    fun addChapter(title: String, startTime: String, endTime: String, language: String = "eng"): Boolean {
        val cleanStart = startTime.trim().ifBlank { "00:00:00.000" }
        val cleanEnd = endTime.trim().ifBlank { cleanStart }
        if (!MkvCommandBuilder.isValidChapterTimestamp(cleanStart) || !MkvCommandBuilder.isValidChapterTimestamp(cleanEnd)) {
            _uiState.update {
                it.copy(errorMessage = "Invalid chapter timestamp format. Use HH:MM:SS.mmm (e.g. 00:05:30.000).")
            }
            return false
        }
        _uiState.update { state ->
            val nextUid = nextUniqueChapterUid(state.chapters)
            state.copy(
                chapters = state.chapters + EditableChapter(
                    uid = nextUid,
                    startTime = cleanStart,
                    endTime = cleanEnd,
                    title = title.ifBlank { "Chapter \${state.chapters.size + 1}" },
                    language = language.ifBlank { "eng" }
                ),
                chaptersModified = true,
                errorMessage = null
            )
        }
        return true
    }

    fun removeChapter(uid: Long) {
        _uiState.update { state ->
            state.copy(
                chapters = state.chapters.filterNot { it.uid == uid },
                chaptersModified = true
            )
        }
    }

    fun importChaptersFile(uri: Uri) {
        viewModelScope.launch {
            val meta = storage.queryMeta(uri)
            runCatching {
                val content = storage.readTextFromUri(uri)
                val parsed = MkvCommandBuilder.parseChaptersAuto(content)
                if (parsed.isEmpty()) {
                    _uiState.update {
                        it.copy(errorMessage = "No valid Matroska XML or OGM chapters found in \${meta.displayName}.")
                    }
                } else {
                    _uiState.update {
                        it.copy(
                            chapters = parsed,
                            chaptersModified = true,
                            errorMessage = null,
                            statusMessage = "Imported \${parsed.size} chapter(s) from \${meta.displayName}"
                        )
                    }
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(errorMessage = "Chapter import failed: \${err.message ?: "Could not read file"}")
                }
            }
        }
    }

    fun exportOutputToFolder(jobId: String, outputPath: String, treeUri: Uri) {
        viewModelScope.launch {
            updateJob(jobId) {
                it.copy(
                    saveStatus = JobSaveStatus.SAVING,
                    saveProgress = 0,
                    saveEtaSeconds = null,
                    saveStageLabel = "Preparing destination folder...",
                    saveIndeterminate = true
                )
            }
            runCatching {
                val count = storage.exportToTreeUri(
                    sourcePath = outputPath,
                    treeUri = treeUri,
                    onProgress = { pct, etaSec, stageLabel, indeterminate ->
                        updateJob(jobId) {
                            it.copy(
                                saveStatus = JobSaveStatus.SAVING,
                                saveProgress = pct,
                                saveEtaSeconds = etaSec,
                                saveStageLabel = stageLabel,
                                saveIndeterminate = indeterminate
                            )
                        }
                    }
                )
                if (count > 0) {
                    updateJob(jobId) {
                        it.copy(
                            saveStatus = JobSaveStatus.SAVING,
                            saveProgress = 98,
                            saveEtaSeconds = null,
                            saveStageLabel = "Cleaning temp output...",
                            saveIndeterminate = true
                        )
                    }
                    // Free the internal staging output copy once safely saved to the user's device folder
                    val protectedNow = activeProtectedPaths(_uiState.value)
                    withContext(Dispatchers.IO) {
                        storage.deleteSavedOutputIfInternal(outputPath, protectedNow)
                    }
                    updateJob(jobId) {
                        it.copy(
                            saveStatus = JobSaveStatus.SAVED,
                            saveProgress = 100,
                            saveEtaSeconds = null,
                            saveStageLabel = "Saved",
                            saveIndeterminate = false,
                            savedCount = count
                        )
                    }
                    refreshAvailableStorage()
                } else {
                    updateJob(jobId) {
                        it.copy(
                            saveStatus = JobSaveStatus.FAILED,
                            saveProgress = 0,
                            saveEtaSeconds = null,
                            saveStageLabel = "",
                            saveIndeterminate = false
                        )
                    }
                    _uiState.update {
                        it.copy(errorMessage = "No output files were found to save.")
                    }
                }
            }.onFailure { err ->
                updateJob(jobId) {
                    it.copy(
                        saveStatus = JobSaveStatus.FAILED,
                        saveProgress = 0,
                        saveEtaSeconds = null,
                        saveStageLabel = "",
                        saveIndeterminate = false
                    )
                }
                _uiState.update { it.copy(errorMessage = "Save failed: \${err.message}") }
            }
        }
    }

    fun importChaptersFromText(rawText: String) {
        val parsed = MkvCommandBuilder.parseYoutubeTimestamps(rawText, _uiState.value.durationSeconds)
            .ifEmpty { MkvCommandBuilder.parseChaptersAuto(rawText) }
        if (parsed.isEmpty()) {
            _uiState.update {
                it.copy(errorMessage = "No valid timestamps found. Use lines like 00:00 Intro or 01:24:10 Credits.")
            }
            return
        }
        _uiState.update {
            it.copy(
                chapters = parsed,
                chaptersModified = true,
                errorMessage = null
            )
        }
    }

    fun addPropEditCoverArt(uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val rawExt = staged.displayName.substringAfterLast('.', "").lowercase()
                val (canonicalExt, mime) = when (rawExt) {
                    "png" -> "png" to "image/png"
                    "webp" -> "webp" to "image/webp"
                    else -> "jpg" to "image/jpeg"
                }
                val coverName = "cover.$canonicalExt"
                val existingCover = _uiState.value.attachments.firstOrNull {
                    !it.isExternal && (it.fileName.startsWith("cover.", ignoreCase = true) ||
                        it.contentType.startsWith("image/", ignoreCase = true))
                }
                val op = if (existingCover != null) {
                    PropEditAttachmentOp(
                        opId = UUID.randomUUID().toString(),
                        type = PropEditAttachmentOpType.REPLACE,
                        targetAttachmentId = existingCover.id,
                        fileName = coverName,
                        mimeType = mime,
                        description = "Cover Art",
                        localPath = staged.file.absolutePath,
                        sizeBytes = staged.sizeBytes
                    )
                } else {
                    PropEditAttachmentOp(
                        opId = UUID.randomUUID().toString(),
                        type = PropEditAttachmentOpType.ADD,
                        fileName = coverName,
                        mimeType = mime,
                        description = "Cover Art",
                        localPath = staged.file.absolutePath,
                        sizeBytes = staged.sizeBytes
                    )
                }
                _uiState.update { s ->
                    val filtered = s.propEditAttachmentOps.filterNot {
                        it.fileName.startsWith("cover.", ignoreCase = true) ||
                            (existingCover != null && it.targetAttachmentId == existingCover.id)
                    }
                    s.copy(
                        propEditAttachmentOps = listOf(op) + filtered,
                        deleteAttachmentIds = if (existingCover != null) s.deleteAttachmentIds - existingCover.id else s.deleteAttachmentIds,
                        coverPreviewPath = staged.file.absolutePath,
                        errorMessage = null
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not queue in-place cover: \${err.message}") }
            }
        }
    }

    fun addPropEditAttachment(uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val mime = when (staged.displayName.substringAfterLast('.', "").lowercase()) {
                    "ttf" -> "application/x-truetype-font"
                    "otf" -> "application/vnd.ms-opentype"
                    "woff" -> "font/woff"
                    "woff2" -> "font/woff2"
                    "jpg", "jpeg" -> "image/jpeg"
                    "png" -> "image/png"
                    "webp" -> "image/webp"
                    else -> "application/octet-stream"
                }
                val op = PropEditAttachmentOp(
                    opId = UUID.randomUUID().toString(),
                    type = PropEditAttachmentOpType.ADD,
                    fileName = staged.displayName,
                    mimeType = mime,
                    description = "Added in-place",
                    localPath = staged.file.absolutePath,
                    sizeBytes = staged.sizeBytes
                )
                _uiState.update { s ->
                    s.copy(
                        propEditAttachmentOps = s.propEditAttachmentOps + op,
                        errorMessage = null
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not queue attachment: \${err.message}") }
            }
        }
    }

    fun replacePropEditAttachment(targetAttachmentId: Int, uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val mime = when (staged.displayName.substringAfterLast('.', "").lowercase()) {
                    "ttf" -> "application/x-truetype-font"
                    "otf" -> "application/vnd.ms-opentype"
                    "jpg", "jpeg" -> "image/jpeg"
                    "png" -> "image/png"
                    "webp" -> "image/webp"
                    else -> "application/octet-stream"
                }
                val op = PropEditAttachmentOp(
                    opId = UUID.randomUUID().toString(),
                    type = PropEditAttachmentOpType.REPLACE,
                    targetAttachmentId = targetAttachmentId,
                    fileName = staged.displayName,
                    mimeType = mime,
                    description = "Replaced in-place",
                    localPath = staged.file.absolutePath,
                    sizeBytes = staged.sizeBytes
                )
                _uiState.update { s ->
                    s.copy(
                        propEditAttachmentOps = s.propEditAttachmentOps.filterNot {
                            it.targetAttachmentId == targetAttachmentId
                        } + op,
                        deleteAttachmentIds = s.deleteAttachmentIds - targetAttachmentId,
                        errorMessage = null
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not queue attachment replacement: \${err.message}") }
            }
        }
    }

    fun renamePropEditAttachment(targetAttachmentId: Int, newName: String, newDesc: String) {
        val cleanName = newName.trim()
        if (cleanName.isEmpty()) return
        val op = PropEditAttachmentOp(
            opId = UUID.randomUUID().toString(),
            type = PropEditAttachmentOpType.UPDATE,
            targetAttachmentId = targetAttachmentId,
            fileName = cleanName,
            description = newDesc.trim()
        )
        _uiState.update { s ->
            s.copy(
                propEditAttachmentOps = s.propEditAttachmentOps.filterNot {
                    it.type == PropEditAttachmentOpType.UPDATE && it.targetAttachmentId == targetAttachmentId
                } + op
            )
        }
    }

    fun removePendingPropEditAttachmentOp(opId: String) {
        _uiState.update { s ->
            s.copy(propEditAttachmentOps = s.propEditAttachmentOps.filterNot { it.opId == opId })
        }
    }

    fun buildLiveMuxCommandPreview(state: MkvStudioUiState = _uiState.value): String {
        val outName = state.outputFileName.trim().ifBlank { "output_muxed.mkv" }
        val args = MkvCommandBuilder.buildMuxArgs(
            outputPath = outName,
            primaryFilePath = state.activeFilePath ?: "input.mkv",
            segmentTitle = state.segmentTitle,
            tracks = state.tracks,
            attachments = state.attachments,
            chaptersXmlPath = if (state.chaptersModified && state.chapters.isNotEmpty()) "chapters.xml" else null,
            stripExistingChapters = state.chaptersModified && state.chapters.isEmpty(),
            splitConfig = state.splitConfig,
            appendedFiles = state.appendedFiles,
            webmMode = state.muxWebmMode,
            stripGlobalTags = state.muxStripGlobalTags,
            stripTrackTags = state.muxStripTrackTags,
            generateChaptersOnAppend = state.muxGenerateChaptersOnAppend,
            extraCliArgs = state.customMuxCliArgs
        )
        return "mkvmerge " + args.joinToString(" ") { MkvCommandBuilder.shellQuoteArg(it) }
    }

    fun buildLivePropEditCommandPreview(state: MkvStudioUiState = _uiState.value): String {
        val globalTagsChanged = state.globalTagFields != state.originalGlobalTagFields
        val args = MkvCommandBuilder.buildPropEditArgs(
            inputPath = state.activeFileName,
            segmentTitle = state.segmentTitle,
            originalSegmentTitle = state.originalSegmentTitle,
            dateUtc = state.dateUtc,
            originalDateUtc = state.originalDateUtc,
            segmentUid = state.segmentUid,
            originalSegmentUid = state.originalSegmentUid,
            prevSegmentUid = state.prevSegmentUid,
            originalPrevSegmentUid = state.originalPrevSegmentUid,
            nextSegmentUid = state.nextSegmentUid,
            originalNextSegmentUid = state.originalNextSegmentUid,
            tracks = state.tracks,
            originalTrackHeaders = state.originalTrackHeaders,
            chaptersXmlPath = if (!state.removeChaptersOnPropEdit && state.chaptersModified && state.chapters.isNotEmpty()) "chapters.xml" else null,
            globalTagsXmlPath = if (!state.removeTagsOnPropEdit && globalTagsChanged && state.globalTagFields.hasAnyContent()) "global_tags.xml" else null,
            clearGlobalTags = !state.removeTagsOnPropEdit && globalTagsChanged && !state.globalTagFields.hasAnyContent(),
            removeChapters = state.removeChaptersOnPropEdit,
            removeTags = state.removeTagsOnPropEdit,
            deleteAttachmentIds = state.deleteAttachmentIds.toList(),
            attachmentOps = state.propEditAttachmentOps,
            trackStatsAction = state.trackStatsAction,
            extraCliArgs = state.customPropEditCliArgs
        )
        return "mkvpropedit " + args.joinToString(" ") { MkvCommandBuilder.shellQuoteArg(it) }
    }

    private fun reloadActiveContainerSilently(filePath: String) {
        viewModelScope.launch {
            runCatching {
                val identified = runner.identifyContainer(filePath).getOrThrow()
                val info = identified.parsed
                val durSec = ((info.container.properties.duration ?: 0.0) / 1_000_000_000.0).toLong()
                val cur = _uiState.value
                if (cur.activeFilePath != filePath) return@runCatching
                val extTracks = cur.tracks.filter { it.isExternal }
                val refreshedInternal = info.tracks.mapIndexed { idx, t ->
                    val existing = cur.tracks.firstOrNull { !it.isExternal && it.id == t.id }
                    val normalizedType = MkvCommandBuilder.normalizeTrackType(
                        probedType = t.type,
                        codec = t.codec,
                        codecId = t.properties.codecId,
                        extension = cur.activeFileName.substringAfterLast('.', ""),
                        preferredType = null
                    )
                    val (resolvedSize, isEst) = resolveInitialTrackSize(t.properties, durSec)
                    EditableTrack(
                        id = t.id,
                        sourceTrackId = t.id,
                        trackNumber = t.properties.number ?: (idx + 1),
                        sourcePath = filePath,
                        sourceLabel = cur.activeFileName,
                        isExternal = false,
                        type = normalizedType,
                        codec = t.codec.ifBlank { t.properties.codecId.ifBlank { normalizedType.uppercase() } },
                        codecId = t.properties.codecId,
                        name = t.properties.trackName.orEmpty(),
                        language = t.properties.language.ifBlank { "und" },
                        languageIetf = t.properties.languageIetf.orEmpty(),
                        selectedForMux = existing?.selectedForMux ?: true,
                        defaultTrack = t.properties.defaultTrack,
                        forcedTrack = t.properties.forcedTrack,
                        trackEnabledFlag = t.properties.enabledTrack,
                        commentaryFlag = t.properties.flagCommentary,
                        hearingImpairedFlag = t.properties.flagHearingImpaired,
                        originalFlag = t.properties.flagOriginal,
                        visualImpairedFlag = t.properties.flagVisualImpaired,
                        textDescriptionsFlag = t.properties.flagTextDescriptions,
                        pixelDimensions = t.properties.pixelDimensions,
                        displayDimensions = t.properties.displayDimensions ?: t.properties.pixelDimensions,
                        stereoMode = t.properties.stereoMode,
                        audioChannels = t.properties.audioChannels,
                        audioSamplingFrequency = t.properties.audioSamplingFrequency?.toInt(),
                        sizeBytes = resolvedSize ?: existing?.sizeBytes,
                        isSizeEstimated = if (resolvedSize != null) isEst else (existing?.isSizeEstimated ?: false)
                    )
                }
                val refreshedAttachments = info.attachments.map { a ->
                    EditableAttachment(
                        id = a.id,
                        fileName = a.fileName.ifBlank { "attachment_\${a.id}" },
                        contentType = a.contentType,
                        description = a.description,
                        sizeBytes = a.size
                    )
                } + cur.attachments.filter { it.isExternal }
                val segTitleVal = info.container.properties.title.orEmpty()
                val dateUtcVal = MkvCommandBuilder.sanitizeIsoDate(info.container.properties.dateUtc)
                    ?: info.container.properties.dateUtc.orEmpty()
                val segUidVal = info.container.properties.segmentUid.orEmpty()
                val prevUidVal = info.container.properties.prevSegmentUid.orEmpty()
                val nextUidVal = info.container.properties.nextSegmentUid.orEmpty()
                val fLen = withContext(Dispatchers.IO) { File(filePath).length() }
                val effectiveSizeBytes = if (fLen > 0L) fLen else cur.fileSizeBytes
                val refreshedInternalAttachBytes = info.attachments.sumOf { it.size.coerceAtLeast(0L) }
                val (sanitizedInternal, _) = sanitizeTrackSizesAgainstFile(
                    tracks = refreshedInternal,
                    fileSizeBytes = effectiveSizeBytes,
                    attachmentsBytes = refreshedInternalAttachBytes
                )
                val origHeadersMap = sanitizedInternal.associate { tr -> tr.id to snapshotTrack(tr) }
                val refreshedTagsCount = info.globalTags.sumOf { it.numEntries }
                val extractedGlobalTags = if (refreshedTagsCount > 0) {
                    val tagFile = File(storage.stagingDir, "reloaded_tags_\${System.currentTimeMillis()}.xml")
                    val xml = runner.extractGlobalTagsXml(filePath, tagFile).getOrDefault("")
                    MkvCommandBuilder.parseGlobalTagsXml(xml)
                } else GlobalTagFields()
                _uiState.update { s ->
                    if (s.activeFilePath != filePath) s else s.copy(
                        fileSizeBytes = if (fLen > 0L) fLen else s.fileSizeBytes,
                        segmentTitle = segTitleVal,
                        dateUtc = dateUtcVal,
                        segmentUid = segUidVal,
                        prevSegmentUid = prevUidVal,
                        nextSegmentUid = nextUidVal,
                        originalSegmentTitle = segTitleVal,
                        originalDateUtc = dateUtcVal,
                        originalSegmentUid = segUidVal,
                        originalPrevSegmentUid = prevUidVal,
                        originalNextSegmentUid = nextUidVal,
                        originalTrackHeaders = origHeadersMap,
                        globalTagsCount = refreshedTagsCount,
                        sourceChapterCount = info.chapters.sumOf { it.numEntries },
                        tracks = sanitizedInternal + extTracks,
                        attachments = refreshedAttachments,
                        propEditAttachmentOps = emptyList(),
                        deleteAttachmentIds = emptySet(),
                        trackStatsAction = TrackStatsAction.NONE,
                        removeChaptersOnPropEdit = false,
                        removeTagsOnPropEdit = false,
                        chaptersModified = false,
                        globalTagFields = if (extractedGlobalTags.hasAnyContent() || refreshedTagsCount == 0) extractedGlobalTags else s.globalTagFields,
                        originalGlobalTagFields = if (extractedGlobalTags.hasAnyContent() || refreshedTagsCount == 0) extractedGlobalTags else s.globalTagFields,
                        rawIdentifyJson = identified.rawJson
                    )
                }
            }
        }
    }

    fun startMuxJob(bypassBatteryGuard: Boolean = false): Boolean {
        return runCatching {
            val state = _uiState.value
            if (state.tracks.none { it.selectedForMux }) return false

            if (!bypassBatteryGuard && state.lowBatteryGuardEnabled) {
                val lowPct = readLowBatteryPercentIfUnplugged()
                if (lowPct != null) {
                    pendingGuardedAction = { startMuxJob(bypassBatteryGuard = true) }
                    _uiState.update {
                        it.copy(
                            lowBatteryWarning = "Battery is at $lowPct% and unplugged. Plug in before heavy muxing or tap Run Anyway."
                        )
                    }
                    return false
                }
            }

            val isSplit = state.splitConfig.mode != SplitMode.NONE
            val shouldOverwrite = state.overwriteOriginal && !isSplit && canOverwriteActiveContainer(state)
            val estimatedBytes = estimateMuxOutputBytes(state)
            val safetyMarginBytes = 32L * 1024L * 1024L
            val requiredBytes = estimatedBytes + safetyMarginBytes

            val rawOutName = state.outputFileName
                .replace('/', '_')
                .replace('\\\\', '_')
                .trim()
                .ifBlank { "output_muxed.mkv" }
            val defaultExt = if (state.muxWebmMode) ".webm" else ".mkv"
            val finalOutName = if (rawOutName.lowercase().let {
                    it.endsWith(".mkv") || it.endsWith(".mka") || it.endsWith(".mks") || it.endsWith(".webm")
                }
            ) rawOutName else "$rawOutName$defaultExt"

            val directOrigParent = if (shouldOverwrite && state.isDirectFilePath && !state.activeFilePath.isNullOrBlank()) {
                val origFile = File(state.activeFilePath)
                origFile.parentFile?.takeIf {
                    it.exists() && it.canWrite() && !storage.isInsideStagingDir(origFile.absolutePath)
                }
            } else null
            val targetDir = when {
                isSplit -> File(storage.outputDir, "split_\${System.currentTimeMillis()}").apply { mkdirs() }
                directOrigParent != null -> directOrigParent
                else -> storage.outputDir.apply { mkdirs() }
            }
            var outFile = if (shouldOverwrite) {
                val safeOrig = state.activeFileName
                    .replace('/', '_')
                    .replace('\\\\', '_')
                    .trim()
                    .ifBlank { finalOutName }
                File(targetDir, ".tmp_overwrite_\${System.currentTimeMillis()}_$safeOrig")
            } else {
                File(targetDir, finalOutName)
            }
            val activeCanonical = state.activeFilePath?.let { runCatching { File(it).canonicalPath }.getOrNull() }
            val outCanonical = runCatching { outFile.canonicalPath }.getOrNull()
            if (activeCanonical != null && outCanonical == activeCanonical) {
                outFile = File(targetDir, "muxed_$finalOutName")
            }

            val exportTarget = if (isSplit) targetDir.absolutePath else outFile.absolutePath
            val jobTitle = when {
                shouldOverwrite && state.appendedFiles.isNotEmpty() ->
                    "Overwrite + Join (\${state.appendedFiles.size + 1} parts): \${state.activeFileName}"
                shouldOverwrite ->
                    "Overwrite \${state.activeFileName}"
                state.appendedFiles.isNotEmpty() ->
                    "Mux + Join (\${state.appendedFiles.size + 1} parts): \${outFile.name}"
                else ->
                    "Mux \${outFile.name}"
            }
            val overwriteTarget = if (shouldOverwrite) {
                OverwriteTarget(
                    directPath = if (state.isDirectFilePath) state.activeFilePath else null,
                    uriString = state.activeFileUri,
                    stagedPathToSync = if (!state.isDirectFilePath) state.activeFilePath else null,
                    isInPlaceAlready = false
                )
            } else null

            viewModelScope.launch {
                val (availOut, availOverwrite) = withContext(Dispatchers.IO) {
                    val outFree = storage.getAvailableOutputSpaceBytes()
                    val ovFree = if (shouldOverwrite && state.isDirectFilePath && !state.activeFilePath.isNullOrBlank()) {
                        storage.getAvailableSpaceForPath(state.activeFilePath)
                    } else outFree
                    outFree to ovFree
                }
                _uiState.update { it.copy(availableStorageBytes = availOut) }
                if (availOut > 0L && estimatedBytes > 0L && availOut < requiredBytes) {
                    _uiState.update {
                        it.copy(
                            errorMessage = "Insufficient free storage: estimated output needs \${formatCompactBytes(requiredBytes)}, but only \${formatCompactBytes(availOut)} is free."
                        )
                    }
                    return@launch
                }
                if (shouldOverwrite && availOverwrite > 0L && estimatedBytes > 0L && availOverwrite < requiredBytes) {
                    _uiState.update {
                        it.copy(
                            errorMessage = "Insufficient space on target drive for safe atomic overwrite (needs \${formatCompactBytes(requiredBytes)}, free \${formatCompactBytes(availOverwrite)})."
                        )
                    }
                    return@launch
                }

                val chaptersPath = if (state.chaptersModified && state.chapters.isNotEmpty()) {
                    storage.writeChaptersXml(MkvCommandBuilder.serializeChaptersXml(state.chapters)).absolutePath
                } else null
                val stripChapters = state.chaptersModified && state.chapters.isEmpty()
                val tempFiles = listOfNotNull(chaptersPath)
                tempFiles.forEach { inFlightProtectedPaths.add(it) }

                val args = MkvCommandBuilder.buildMuxArgs(
                    outputPath = outFile.absolutePath,
                    primaryFilePath = state.activeFilePath,
                    segmentTitle = state.segmentTitle,
                    tracks = state.tracks,
                    attachments = state.attachments,
                    chaptersXmlPath = chaptersPath,
                    stripExistingChapters = stripChapters,
                    splitConfig = state.splitConfig,
                    appendedFiles = state.appendedFiles,
                    webmMode = state.muxWebmMode,
                    stripGlobalTags = state.muxStripGlobalTags,
                    stripTrackTags = state.muxStripTrackTags,
                    generateChaptersOnAppend = state.muxGenerateChaptersOnAppend,
                    extraCliArgs = state.customMuxCliArgs
                )
                enqueueJob(
                    title = jobTitle,
                    tool = MkvTool.MKVMERGE,
                    args = args,
                    outputPath = exportTarget,
                    overwriteTarget = overwriteTarget,
                    tempFilesToProtect = tempFiles
                )
            }
            true
        }.onFailure { err ->
            _uiState.update {
                it.copy(errorMessage = "Could not start multiplexing: \${err.message ?: err.javaClass.simpleName}")
            }
        }.getOrDefault(false)
    }

    fun startExtractJob(
        trackIds: Set<Int>,
        attachmentIds: Set<Int>,
        extractChapters: Boolean,
        chaptersSimpleOgm: Boolean,
        extractTags: Boolean,
        extractCuesheet: Boolean,
        extractTimestampsV2: Boolean,
        bypassBatteryGuard: Boolean = false
    ): Boolean {
        return runCatching {
            val state = _uiState.value
            val inputPath = state.activeFilePath ?: return false
            if (!state.isMatroskaContainer) {
                _uiState.update {
                    it.copy(errorMessage = "mkvextract requires a Matroska (.mkv/.mka/.webm) container. Remux this \${state.containerType} file to MKV first.")
                }
                return false
            }
            if (!bypassBatteryGuard && state.lowBatteryGuardEnabled) {
                val lowPct = readLowBatteryPercentIfUnplugged()
                if (lowPct != null) {
                    pendingGuardedAction = {
                        startExtractJob(
                            trackIds, attachmentIds, extractChapters, chaptersSimpleOgm,
                            extractTags, extractCuesheet, extractTimestampsV2, bypassBatteryGuard = true
                        )
                    }
                    _uiState.update {
                        it.copy(
                            lowBatteryWarning = "Battery is at $lowPct% and unplugged. Plug in before extracting or tap Run Anyway."
                        )
                    }
                    return false
                }
            }
            val baseName = state.activeFileName.substringBeforeLast('.')
            val internalTracks = state.tracks.filterNot { it.isExternal }
            val selectedTracks = internalTracks.filter { it.id in trackIds }
            val selectedAttachments = state.attachments.filter { !it.isExternal && it.id in attachmentIds }
            val estimatedExtractBytes = selectedTracks.sumOf { (it.sizeBytes ?: 0L).coerceAtLeast(0L) } +
                selectedAttachments.sumOf { it.sizeBytes.coerceAtLeast(0L) }
            val requiredBytes = if (estimatedExtractBytes > 0L) estimatedExtractBytes + (16L * 1024L * 1024L) else 0L

            viewModelScope.launch {
                val availBytes = withContext(Dispatchers.IO) { storage.getAvailableOutputSpaceBytes() }
                _uiState.update { it.copy(availableStorageBytes = availBytes) }
                if (availBytes > 0L && requiredBytes > 0L && availBytes < requiredBytes) {
                    _uiState.update {
                        it.copy(
                            errorMessage = "Insufficient free storage to extract: needs ~\${formatCompactBytes(requiredBytes)}, free \${formatCompactBytes(availBytes)}."
                        )
                    }
                    return@launch
                }
                val jobOutDir = File(storage.outputDir, "extract_\${System.currentTimeMillis()}").apply { mkdirs() }
                val args = MkvCommandBuilder.buildExtractArgs(
                    inputPath = inputPath,
                    outputDir = jobOutDir.absolutePath,
                    baseName = baseName,
                    selectedTracks = selectedTracks,
                    allInternalTracks = internalTracks,
                    selectedAttachments = selectedAttachments,
                    extractChapters = extractChapters,
                    chaptersSimpleOgm = chaptersSimpleOgm,
                    extractTags = extractTags,
                    extractCuesheet = extractCuesheet,
                    extractTimestampsV2 = extractTimestampsV2
                )
                enqueueJob("Extract from \${state.activeFileName}", MkvTool.MKVEXTRACT, args, jobOutDir.absolutePath)
            }
            true
        }.onFailure { err ->
            _uiState.update {
                it.copy(errorMessage = "Could not start extraction: \${err.message ?: err.javaClass.simpleName}")
            }
        }.getOrDefault(false)
    }

    fun applyHeaderEditsInPlace(onStarted: () -> Unit = {}) {
        val state = _uiState.value
        val inputPath = state.activeFilePath ?: return
        if (!state.isMatroskaContainer) {
            _uiState.update {
                it.copy(errorMessage = "mkvpropedit only edits Matroska / WebM files. Remux this \${state.containerType} file to MKV first.")
            }
            return
        }
        // Validate non-empty UID & ISO date edits up front instead of silently dropping them
        if (state.segmentUid.trim() != state.originalSegmentUid.trim() &&
            state.segmentUid.isNotBlank() && MkvCommandBuilder.sanitizeHexUid(state.segmentUid) == null
        ) {
            _uiState.update { it.copy(errorMessage = "Invalid Segment UID. Enter 32 hex characters (optional 0x prefix).") }
            return
        }
        if (state.prevSegmentUid.trim() != state.originalPrevSegmentUid.trim() &&
            state.prevSegmentUid.isNotBlank() && MkvCommandBuilder.sanitizeHexUid(state.prevSegmentUid) == null
        ) {
            _uiState.update { it.copy(errorMessage = "Invalid Previous Segment UID. Enter 32 hex characters.") }
            return
        }
        if (state.nextSegmentUid.trim() != state.originalNextSegmentUid.trim() &&
            state.nextSegmentUid.isNotBlank() && MkvCommandBuilder.sanitizeHexUid(state.nextSegmentUid) == null
        ) {
            _uiState.update { it.copy(errorMessage = "Invalid Next Segment UID. Enter 32 hex characters.") }
            return
        }
        if (state.dateUtc.trim() != state.originalDateUtc.trim() &&
            state.dateUtc.isNotBlank() && MkvCommandBuilder.sanitizeIsoDate(state.dateUtc) == null
        ) {
            _uiState.update { it.copy(errorMessage = "Invalid Date format. Use ISO-8601 UTC (YYYY-MM-DDTHH:MM:SSZ).") }
            return
        }

        // Pre-flight diff BEFORE copying multi-GB files or writing temp XMLs
        val globalTagsChanged = state.globalTagFields != state.originalGlobalTagFields
        val shouldWriteChapters = !state.removeChaptersOnPropEdit && state.chaptersModified && state.chapters.isNotEmpty()
        val shouldWriteGlobalTags = !state.removeTagsOnPropEdit &&
            state.globalTagFields.hasAnyContent() &&
            (globalTagsChanged || state.globalTagsCount == 0)
        val clearGlobalTags = !state.removeTagsOnPropEdit &&
            globalTagsChanged &&
            !state.globalTagFields.hasAnyContent()

        val dryRunArgs = MkvCommandBuilder.buildPropEditArgs(
            inputPath = inputPath,
            segmentTitle = state.segmentTitle,
            originalSegmentTitle = state.originalSegmentTitle,
            dateUtc = state.dateUtc,
            originalDateUtc = state.originalDateUtc,
            segmentUid = state.segmentUid,
            originalSegmentUid = state.originalSegmentUid,
            prevSegmentUid = state.prevSegmentUid,
            originalPrevSegmentUid = state.originalPrevSegmentUid,
            nextSegmentUid = state.nextSegmentUid,
            originalNextSegmentUid = state.originalNextSegmentUid,
            tracks = state.tracks,
            originalTrackHeaders = state.originalTrackHeaders,
            chaptersXmlPath = if (shouldWriteChapters) "chapters.xml" else null,
            globalTagsXmlPath = if (shouldWriteGlobalTags) "global_tags.xml" else null,
            clearGlobalTags = clearGlobalTags,
            removeChapters = state.removeChaptersOnPropEdit,
            removeTags = state.removeTagsOnPropEdit,
            deleteAttachmentIds = state.deleteAttachmentIds.toList(),
            attachmentOps = state.propEditAttachmentOps,
            trackStatsAction = state.trackStatsAction,
            extraCliArgs = state.customPropEditCliArgs
        )
        if (dryRunArgs.size <= 1) {
            _uiState.update { it.copy(errorMessage = "No header changes detected to write.") }
            return
        }

        viewModelScope.launch {
            runCatching {
                val shouldOverwrite = state.overwriteOriginal && canOverwriteActiveContainer(state)
                val (targetPath, overwriteTarget) = resolvePropEditTarget(state, inputPath, shouldOverwrite)
                val chaptersPath = if (shouldWriteChapters) {
                    storage.writeChaptersXml(MkvCommandBuilder.serializeChaptersXml(state.chapters)).absolutePath
                } else null
                val globalTagsPath = if (shouldWriteGlobalTags) {
                    storage.writeTagsXml(MkvCommandBuilder.serializeGlobalTagsXml(state.globalTagFields)).absolutePath
                } else null
                val tempFiles = listOfNotNull(chaptersPath, globalTagsPath)
                tempFiles.forEach { inFlightProtectedPaths.add(it) }

                val args = MkvCommandBuilder.buildPropEditArgs(
                    inputPath = targetPath,
                    segmentTitle = state.segmentTitle,
                    originalSegmentTitle = state.originalSegmentTitle,
                    dateUtc = state.dateUtc,
                    originalDateUtc = state.originalDateUtc,
                    segmentUid = state.segmentUid,
                    originalSegmentUid = state.originalSegmentUid,
                    prevSegmentUid = state.prevSegmentUid,
                    originalPrevSegmentUid = state.originalPrevSegmentUid,
                    nextSegmentUid = state.nextSegmentUid,
                    originalNextSegmentUid = state.originalNextSegmentUid,
                    tracks = state.tracks,
                    originalTrackHeaders = state.originalTrackHeaders,
                    chaptersXmlPath = chaptersPath,
                    globalTagsXmlPath = globalTagsPath,
                    clearGlobalTags = clearGlobalTags,
                    removeChapters = state.removeChaptersOnPropEdit,
                    removeTags = state.removeTagsOnPropEdit,
                    deleteAttachmentIds = state.deleteAttachmentIds.toList(),
                    attachmentOps = state.propEditAttachmentOps,
                    trackStatsAction = state.trackStatsAction,
                    extraCliArgs = state.customPropEditCliArgs
                )
                val title = when {
                    overwriteTarget?.isInPlaceAlready == true -> "Instant In-Place Patch: \${state.activeFileName}"
                    shouldOverwrite -> "Patch headers (SAF sync): \${state.activeFileName}"
                    else -> "Edit headers (copy): \${state.activeFileName}"
                }
                onStarted()
                enqueueJob(title, MkvTool.MKVPROPEDIT, args, targetPath, overwriteTarget, tempFiles)
            }.onFailure { err ->
                _uiState.update {
                    it.copy(errorMessage = "Header edit failed to start: \${err.message ?: err.javaClass.simpleName}")
                }
            }
        }
    }

    fun applyChaptersOnly(onStarted: () -> Unit = {}) {
        val state = _uiState.value
        val inputPath = state.activeFilePath ?: return
        if (!state.isMatroskaContainer) {
            _uiState.update {
                it.copy(errorMessage = "Writing chapters in-place requires a Matroska / WebM file. Remux to MKV first.")
            }
            return
        }
        viewModelScope.launch {
            runCatching {
                val shouldOverwrite = state.overwriteOriginal && canOverwriteActiveContainer(state)
                val (targetPath, overwriteTarget) = resolvePropEditTarget(state, inputPath, shouldOverwrite)
                val xmlFile = if (state.chapters.isNotEmpty()) {
                    storage.writeChaptersXml(MkvCommandBuilder.serializeChaptersXml(state.chapters))
                } else null
                val tempFiles = listOfNotNull(xmlFile?.absolutePath)
                tempFiles.forEach { inFlightProtectedPaths.add(it) }
                val args = if (xmlFile == null) {
                    listOf(targetPath, "--chapters", "")
                } else {
                    listOf(targetPath, "--chapters", xmlFile.absolutePath)
                }
                val title = when {
                    state.chapters.isEmpty() && overwriteTarget?.isInPlaceAlready == true ->
                        "Instant Clear Chapters: \${state.activeFileName}"
                    state.chapters.isEmpty() && shouldOverwrite ->
                        "Clear chapters (SAF sync): \${state.activeFileName}"
                    state.chapters.isEmpty() ->
                        "Clear chapters (copy): \${state.activeFileName}"
                    overwriteTarget?.isInPlaceAlready == true ->
                        "Instant Patch \${state.chapters.size} chapters"
                    shouldOverwrite ->
                        "Write \${state.chapters.size} chapters (SAF sync)"
                    else ->
                        "Write \${state.chapters.size} chapters (copy)"
                }
                onStarted()
                enqueueJob(title, MkvTool.MKVPROPEDIT, args, targetPath, overwriteTarget, tempFiles)
            }.onFailure { err ->
                _uiState.update {
                    it.copy(errorMessage = "Chapter write failed to start: \${err.message ?: err.javaClass.simpleName}")
                }
            }
        }
    }

    private suspend fun resolvePropEditTarget(
        state: MkvStudioUiState,
        inputPath: String,
        shouldOverwrite: Boolean
    ): Pair<String, OverwriteTarget?> {
        val file = File(inputPath)
        if (!shouldOverwrite) {
            return storage.makeWritableCopy(inputPath, state.activeFileName).absolutePath to null
        }
        if (state.isDirectFilePath && file.exists() && file.canWrite() && !storage.isInsideStagingDir(inputPath)) {
            return inputPath to OverwriteTarget(
                directPath = inputPath,
                uriString = state.activeFileUri,
                stagedPathToSync = null,
                isInPlaceAlready = true
            )
        }
        if (!state.activeFileUri.isNullOrBlank()) {
            val directResolved = withContext(Dispatchers.IO) {
                runCatching { storage.tryResolveDirectReadableFile(Uri.parse(state.activeFileUri)) }.getOrNull()
            }
            if (directResolved != null && directResolved.exists() && directResolved.canWrite() &&
                !storage.isInsideStagingDir(directResolved.absolutePath)
            ) {
                return directResolved.absolutePath to OverwriteTarget(
                    directPath = directResolved.absolutePath,
                    uriString = state.activeFileUri,
                    stagedPathToSync = null,
                    isInPlaceAlready = true
                )
            }
        }
        val writablePath = if (file.exists() && file.canWrite()) {
            inputPath
        } else {
            storage.makeWritableCopy(inputPath, state.activeFileName).absolutePath
        }
        return writablePath to OverwriteTarget(
            directPath = if (state.isDirectFilePath) inputPath else null,
            uriString = state.activeFileUri,
            stagedPathToSync = if (!state.isDirectFilePath) inputPath else null,
            isInPlaceAlready = false
        )
    }

    fun cancelJob(jobId: String) {
        // Remove if still queued
        val queuedIdx = pendingJobQueue.indexOfFirst { it.jobId == jobId }
        if (queuedIdx >= 0) {
            val removed = pendingJobQueue.removeAt(queuedIdx)
            removed.tempFilesToProtect.forEach { inFlightProtectedPaths.remove(it) }
        }
        runner.cancel(jobId)
        activeJobCoroutines.remove(jobId)?.cancel()
        val job = _uiState.value.jobs.firstOrNull { it.id == jobId }
        _uiState.update { state ->
            state.copy(
                jobs = state.jobs.map { if (it.id == jobId) it.copy(status = JobStatus.CANCELLED) else it }
            )
        }
        if (job != null && job.overwriteOriginal && !job.outputPath.isNullOrBlank()) {
            val outPath = job.outputPath
            if (File(outPath).name.startsWith(".tmp_overwrite_")) {
                viewModelScope.launch(Dispatchers.IO) {
                    storage.deleteSavedOutputIfInternal(outPath, activeProtectedPaths(_uiState.value))
                    refreshAvailableStorage()
                }
            }
        }
        pumpJobQueue()
        stopJobServiceIfIdle()
    }

    private fun postCompletionNotification(jobId: String, title: String, success: Boolean, summary: String) {
        val ctx = getApplication<Application>()
        runCatching {
            val manager = ctx.getSystemService(NotificationManager::class.java) ?: return
            val openIntent = Intent(ctx, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val openPi = PendingIntent.getActivity(
                ctx,
                101,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val notif = NotificationCompat.Builder(ctx, MkvStudioApp.JOBS_CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_notification_jobs)
                .setContentTitle(title)
                .setContentText(summary.ifBlank { if (success) "Completed successfully" else "Job failed" })
                .setContentIntent(openPi)
                .setAutoCancel(true)
                .addAction(0, "Open App", openPi)
                .build()
            manager.notify(jobId.hashCode(), notif)
        }
    }

    private fun stopJobServiceIfIdle() {
        val stillBusy = _uiState.value.jobs.any {
            it.status == JobStatus.RUNNING ||
                it.status == JobStatus.QUEUED ||
                it.saveStatus == JobSaveStatus.SAVING
        }
        if (!stillBusy && pendingJobQueue.isEmpty()) {
            val ctx = getApplication<Application>()
            runCatching {
                ctx.stopService(Intent(ctx, MkvJobService::class.java))
            }
        }
    }

    private fun enqueueJob(
        title: String,
        tool: MkvTool,
        args: List<String>,
        outputPath: String?,
        overwriteTarget: OverwriteTarget? = null,
        tempFilesToProtect: List<String> = emptyList()
    ) {
        val jobId = UUID.randomUUID().toString()
        val hasRunning = _uiState.value.jobs.any { it.status == JobStatus.RUNNING }
        val cmdPreview = "\${tool.displayName} " + args.joinToString(" ") { MkvCommandBuilder.shellQuoteArg(it) }
        val newJob = MkvJobRecord(
            id = jobId,
            title = title,
            tool = tool,
            commandPreview = cmdPreview,
            status = if (hasRunning) JobStatus.QUEUED else JobStatus.RUNNING,
            progress = 0,
            logs = emptyList(),
            outputPath = outputPath,
            overwriteOriginal = overwriteTarget != null,
            startedAtMs = SystemClock.elapsedRealtime(),
            inputSizeBytes = _uiState.value.fileSizeBytes
        )
        _uiState.update { it.copy(jobs = listOf(newJob) + it.jobs, errorMessage = null) }

        val spec = PendingJobSpec(jobId, title, tool, args, outputPath, overwriteTarget, tempFilesToProtect)
        if (hasRunning) {
            pendingJobQueue.addLast(spec)
        } else {
            launchJobSpec(spec)
        }
    }

    private fun pumpJobQueue() {
        if (_uiState.value.jobs.any { it.status == JobStatus.RUNNING }) return
        val next = pendingJobQueue.removeFirstOrNull() ?: return
        updateJob(next.jobId) { it.copy(status = JobStatus.RUNNING, startedAtMs = SystemClock.elapsedRealtime()) }
        launchJobSpec(next)
    }

    private fun launchJobSpec(spec: PendingJobSpec) {
        val jobId = spec.jobId
        val title = spec.title
        val tool = spec.tool
        val args = spec.args
        val outputPath = spec.outputPath
        val overwriteTarget = spec.overwriteTarget
        val jobStartMs = SystemClock.elapsedRealtime()
        val ctx = getApplication<Application>()

        runCatching {
            ContextCompat.startForegroundService(
                ctx,
                Intent(ctx, MkvJobService::class.java).apply {
                    action = MkvJobService.ACTION_START
                    putExtra(MkvJobService.EXTRA_TITLE, title)
                    putExtra(MkvJobService.EXTRA_JOB_ID, jobId)
                }
            )
        }

        val jobCoroutine = viewModelScope.launch {
            val logBuffer = ArrayDeque<String>(80)
            var lastProgressUiMs = 0L
            var lastNotifUpdateMs = 0L
            try {
                runner.execute(jobId, tool, args).collect { event ->
                    when (event) {
                        is ExecutionEvent.Progress -> {
                            val nowMs = SystemClock.elapsedRealtime()
                            if (nowMs - lastProgressUiMs >= 65L || event.percent == 0 || event.percent >= 100) {
                                lastProgressUiMs = nowMs
                                updateJob(jobId) { it.copy(progress = event.percent) }
                            }
                            if (MkvJobService.isRunning && (nowMs - lastNotifUpdateMs >= 400L || event.percent >= 100)) {
                                lastNotifUpdateMs = nowMs
                                runCatching {
                                    ctx.startService(
                                        Intent(ctx, MkvJobService::class.java).apply {
                                            action = MkvJobService.ACTION_UPDATE
                                            putExtra(MkvJobService.EXTRA_TITLE, title)
                                            putExtra(MkvJobService.EXTRA_PROGRESS, event.percent)
                                            putExtra(MkvJobService.EXTRA_JOB_ID, jobId)
                                        }
                                    )
                                }
                            }
                        }
                        is ExecutionEvent.LogLine -> {
                            if (logBuffer.size >= 80) logBuffer.removeFirst()
                            logBuffer.addLast(event.line)
                        }
                        is ExecutionEvent.Completed -> {
                            val elapsedMs = (SystemClock.elapsedRealtime() - jobStartMs).coerceAtLeast(100L)
                            val nextStatus = if (event.exitCode == 0) JobStatus.COMPLETED else JobStatus.FAILED
                            val finalLogs = if (event.exitCode == 0) {
                                logBuffer.toList()
                            } else {
                                logBuffer.toList() + "Exited with code \${event.exitCode}"
                            }
                            val lastDetail = logBuffer.lastOrNull { it.isNotBlank() }?.take(140)
                            val measuredOutBytes = if (event.exitCode == 0 && !outputPath.isNullOrBlank()) {
                                withContext(Dispatchers.IO) {
                                    val f = File(outputPath)
                                    if (f.isDirectory) f.listFiles()?.sumOf { it.length() } ?: 0L else f.length()
                                }
                            } else 0L

                            if (event.exitCode == 0 && overwriteTarget != null && !outputPath.isNullOrBlank()) {
                                if (overwriteTarget.isInPlaceAlready) {
                                    updateJob(jobId) {
                                        it.copy(
                                            status = JobStatus.COMPLETED,
                                            progress = 100,
                                            logs = finalLogs,
                                            saveStatus = JobSaveStatus.SAVED,
                                            saveProgress = 100,
                                            saveEtaSeconds = null,
                                            savedCount = 1,
                                            durationMs = elapsedMs,
                                            outputSizeBytes = measuredOutBytes
                                        )
                                    }
                                    _uiState.update { s ->
                                        if (s.activeFilePath == outputPath && measuredOutBytes > 0L) {
                                            s.copy(
                                                fileSizeBytes = measuredOutBytes,
                                                originalSegmentTitle = s.segmentTitle,
                                                originalDateUtc = s.dateUtc,
                                                originalSegmentUid = s.segmentUid,
                                                originalPrevSegmentUid = s.prevSegmentUid,
                                                originalNextSegmentUid = s.nextSegmentUid,
                                                originalTrackHeaders = s.tracks.associate { tr -> tr.id to snapshotTrack(tr) },
                                                propEditAttachmentOps = emptyList(),
                                                deleteAttachmentIds = emptySet(),
                                                trackStatsAction = TrackStatsAction.NONE,
                                                globalTagFields = if (s.removeTagsOnPropEdit) GlobalTagFields() else s.globalTagFields,
                                                originalGlobalTagFields = if (s.removeTagsOnPropEdit) GlobalTagFields() else s.globalTagFields,
                                                chaptersModified = false,
                                                removeChaptersOnPropEdit = false,
                                                removeTagsOnPropEdit = false
                                            )
                                        } else s
                                    }
                                    if (_uiState.value.activeFilePath == outputPath) {
                                        reloadActiveContainerSilently(outputPath)
                                    }
                                    postCompletionNotification(jobId, title, true, "Patched in-place (\${elapsedMs}ms)")
                                } else {
                                    updateJob(jobId) {
                                        it.copy(
                                            status = JobStatus.COMPLETED,
                                            progress = 100,
                                            logs = finalLogs,
                                            saveStatus = JobSaveStatus.SAVING,
                                            saveProgress = 0,
                                            saveEtaSeconds = null,
                                            saveStageLabel = "Preparing target file...",
                                            saveIndeterminate = true,
                                            durationMs = elapsedMs,
                                            outputSizeBytes = measuredOutBytes
                                        )
                                    }
                                    val overwriteResult = storage.overwriteOriginalFile(
                                        sourceFile = File(outputPath),
                                        originalDirectPath = overwriteTarget.directPath,
                                        originalUriString = overwriteTarget.uriString,
                                        onProgress = { pct, etaSec, stageLabel, indeterminate ->
                                            updateJob(jobId) {
                                                it.copy(
                                                    saveStatus = JobSaveStatus.SAVING,
                                                    saveProgress = pct,
                                                    saveEtaSeconds = etaSec,
                                                    saveStageLabel = stageLabel,
                                                    saveIndeterminate = indeterminate
                                                )
                                            }
                                        }
                                    )
                                    overwriteResult.onSuccess { writtenBytes ->
                                        val srcFile = File(outputPath)
                                        if (!overwriteTarget.stagedPathToSync.isNullOrBlank() &&
                                            outputPath != overwriteTarget.stagedPathToSync
                                        ) {
                                            updateJob(jobId) {
                                                it.copy(
                                                    saveStatus = JobSaveStatus.SAVING,
                                                    saveProgress = 97,
                                                    saveEtaSeconds = null,
                                                    saveStageLabel = "Syncing session cache...",
                                                    saveIndeterminate = false
                                                )
                                            }
                                            storage.replaceStagedFileAndDeleteSource(
                                                srcFile,
                                                overwriteTarget.stagedPathToSync,
                                                onProgress = { cachePct ->
                                                    val mapped = 96 + (cachePct * 3) / 100
                                                    updateJob(jobId) {
                                                        it.copy(
                                                            saveStatus = JobSaveStatus.SAVING,
                                                            saveProgress = mapped.coerceIn(96, 99),
                                                            saveEtaSeconds = null,
                                                            saveStageLabel = "Syncing session cache ($cachePct%)",
                                                            saveIndeterminate = false
                                                        )
                                                    }
                                                }
                                            )
                                        } else if (outputPath != overwriteTarget.directPath &&
                                            outputPath != overwriteTarget.stagedPathToSync
                                        ) {
                                            updateJob(jobId) {
                                                it.copy(
                                                    saveStatus = JobSaveStatus.SAVING,
                                                    saveProgress = 98,
                                                    saveEtaSeconds = null,
                                                    saveStageLabel = "Cleaning temp output...",
                                                    saveIndeterminate = true
                                                )
                                            }
                                            val protectedNow = activeProtectedPaths(_uiState.value)
                                            withContext(Dispatchers.IO) {
                                                storage.deleteSavedOutputIfInternal(outputPath, protectedNow)
                                            }
                                        }
                                        val totalElapsedMs = (SystemClock.elapsedRealtime() - jobStartMs).coerceAtLeast(100L)
                                        updateJob(jobId) {
                                            it.copy(
                                                saveStatus = JobSaveStatus.SAVED,
                                                saveProgress = 100,
                                                saveEtaSeconds = null,
                                                saveStageLabel = "Overwritten",
                                                saveIndeterminate = false,
                                                savedCount = 1,
                                                durationMs = totalElapsedMs,
                                                outputSizeBytes = if (writtenBytes > 0L) writtenBytes else it.outputSizeBytes
                                            )
                                        }
                                        _uiState.update { s ->
                                            val isSameContainer = (overwriteTarget.uriString != null && s.activeFileUri == overwriteTarget.uriString) ||
                                                (overwriteTarget.directPath != null && s.activeFilePath == overwriteTarget.directPath)
                                            if (isSameContainer && writtenBytes > 0L) {
                                                s.copy(
                                                    fileSizeBytes = writtenBytes,
                                                    originalSegmentTitle = s.segmentTitle,
                                                    originalDateUtc = s.dateUtc,
                                                    originalSegmentUid = s.segmentUid,
                                                    originalPrevSegmentUid = s.prevSegmentUid,
                                                    originalNextSegmentUid = s.nextSegmentUid,
                                                    originalTrackHeaders = s.tracks.associate { tr -> tr.id to snapshotTrack(tr) },
                                                    propEditAttachmentOps = emptyList(),
                                                    deleteAttachmentIds = emptySet(),
                                                    trackStatsAction = TrackStatsAction.NONE,
                                                    globalTagFields = if (s.removeTagsOnPropEdit) GlobalTagFields() else s.globalTagFields,
                                                    originalGlobalTagFields = if (s.removeTagsOnPropEdit) GlobalTagFields() else s.globalTagFields,
                                                    chaptersModified = false,
                                                    removeChaptersOnPropEdit = false,
                                                    removeTagsOnPropEdit = false
                                                )
                                            } else s
                                        }
                                        val activePathNow = _uiState.value.activeFilePath
                                        if (!activePathNow.isNullOrBlank()) {
                                            reloadActiveContainerSilently(activePathNow)
                                        }
                                        postCompletionNotification(jobId, title, true, "Saved (\${formatCompactBytes(writtenBytes)})")
                                    }.onFailure { err ->
                                        if (err is CancellationException) throw err
                                        updateJob(jobId) {
                                            it.copy(
                                                saveStatus = JobSaveStatus.FAILED,
                                                saveProgress = 0,
                                                saveEtaSeconds = null,
                                                saveStageLabel = "",
                                                saveIndeterminate = false,
                                                logs = it.logs + "Overwrite blocked: \${err.message ?: "Write permission denied"}"
                                            )
                                        }
                                        _uiState.update {
                                            it.copy(
                                                errorMessage = err.message
                                                    ?: "Android blocked direct overwrite. Use Save to Folder on the job card instead."
                                            )
                                        }
                                        postCompletionNotification(jobId, title, false, "Overwrite blocked — tap to save copy")
                                    }
                                }
                            } else {
                                updateJob(jobId) {
                                    it.copy(
                                        status = nextStatus,
                                        progress = if (event.exitCode == 0) 100 else it.progress,
                                        logs = finalLogs,
                                        durationMs = elapsedMs,
                                        outputSizeBytes = measuredOutBytes
                                    )
                                }
                                if (event.exitCode != 0) {
                                    val detailSuffix = if (!lastDetail.isNullOrBlank()) ": $lastDetail" else ""
                                    _uiState.update {
                                        it.copy(errorMessage = "\${tool.displayName} failed (exit \${event.exitCode})$detailSuffix")
                                    }
                                }
                                if (event.exitCode != 0 && overwriteTarget != null && !outputPath.isNullOrBlank() &&
                                    File(outputPath).name.startsWith(".tmp_overwrite_")
                                ) {
                                    withContext(Dispatchers.IO) {
                                        storage.deleteSavedOutputIfInternal(outputPath, activeProtectedPaths(_uiState.value))
                                    }
                                }
                                postCompletionNotification(
                                    jobId,
                                    title,
                                    event.exitCode == 0,
                                    if (event.exitCode == 0) "Completed (\${formatCompactBytes(measuredOutBytes)})"
                                    else "Failed (exit \${event.exitCode})"
                                )
                            }
                        }
                        is ExecutionEvent.Failed -> {
                            val elapsedMs = (SystemClock.elapsedRealtime() - jobStartMs).coerceAtLeast(100L)
                            val finalLogs = logBuffer.toList() + "Error: \${event.error}"
                            updateJob(jobId) {
                                it.copy(status = JobStatus.FAILED, logs = finalLogs, durationMs = elapsedMs)
                            }
                            _uiState.update {
                                it.copy(errorMessage = "Job failed: \${event.error}")
                            }
                            if (overwriteTarget != null && !outputPath.isNullOrBlank() &&
                                File(outputPath).name.startsWith(".tmp_overwrite_")
                            ) {
                                withContext(Dispatchers.IO) {
                                    storage.deleteSavedOutputIfInternal(outputPath, activeProtectedPaths(_uiState.value))
                                }
                            }
                            postCompletionNotification(jobId, title, false, event.error)
                        }
                    }
                }
            } catch (_: CancellationException) {
                if (overwriteTarget != null && !outputPath.isNullOrBlank() &&
                    File(outputPath).name.startsWith(".tmp_overwrite_")
                ) {
                    storage.deleteSavedOutputIfInternal(outputPath, activeProtectedPaths(_uiState.value))
                }
            } finally {
                spec.tempFilesToProtect.forEach { inFlightProtectedPaths.remove(it) }
                activeJobCoroutines.remove(jobId)
                refreshAvailableStorage()
                pumpJobQueue()
                stopJobServiceIfIdle()
            }
        }
        activeJobCoroutines[jobId] = jobCoroutine
    }

    private fun updateJob(jobId: String, transform: (MkvJobRecord) -> MkvJobRecord) {
        _uiState.update { state ->
            state.copy(jobs = state.jobs.map { if (it.id == jobId) transform(it) else it })
        }
    }
}
`;

  return [
    {
      path: `${base}/data/model/MkvModels.kt`,
      content: mkvModelsKt,
      language: 'kotlin',
      category: 'kotlin-engine',
      description: 'Kotlinx Serialization schemas for mkvmerge -J JSON output (unsigned 64-bit UID safe) plus track, attachment, chapter, and job save state models.',
    },
    {
      path: `${base}/core/engine/MkvBinaryRunner.kt`,
      content: mkvBinaryRunnerKt,
      language: 'kotlin',
      category: 'kotlin-engine',
      description: 'Native ProcessBuilder engine executing libmkvmerge/extract/propedit/info cleanly under POSIX C locale with chapter extraction and deduplicated progress events.',
    },
    {
      path: `${base}/core/engine/MkvCommandBuilder.kt`,
      content: mkvCommandBuilderKt,
      language: 'kotlin',
      category: 'kotlin-engine',
      description: 'Verified CLI argument builder for mkvmerge, mkvextract, mkvpropedit, accurate EAC3/codec type detection, and Matroska XML chapter serialization/parsing.',
    },
    {
      path: `${base}/core/storage/SafStorageHelper.kt`,
      content: safStorageHelperKt,
      language: 'kotlin',
      category: 'kotlin-engine',
      description: 'Android Scoped Storage (SAF) bridge with zero-copy path detection, writable copy fallback for mkvpropedit, and SAF folder export.',
    },
    {
      path: `${base}/service/MkvJobService.kt`,
      content: mkvJobServiceKt,
      language: 'kotlin',
      category: 'kotlin-engine',
      description: 'Android Foreground Service (dataSync) maintaining background progress notifications during heavy remux jobs.',
    },
    {
      path: `${base}/viewmodel/MkvStudioViewModel.kt`,
      content: viewModelKt,
      language: 'kotlin',
      category: 'kotlin-engine',
      description: 'Unidirectional StateFlow ViewModel coordinating SAF file import, chapter loading, multi-track probing, muxing, extraction, header editing, and per-job save status.',
    },
  ];
}
