package com.mkvstudio.android.data.model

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
