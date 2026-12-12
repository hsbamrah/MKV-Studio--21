package com.mkvstudio.android.core.engine

import com.mkvstudio.android.data.model.AppendedFile
import com.mkvstudio.android.data.model.EditableAttachment
import com.mkvstudio.android.data.model.EditableChapter
import com.mkvstudio.android.data.model.EditableTrack
import com.mkvstudio.android.data.model.SplitConfig
import com.mkvstudio.android.data.model.SplitMode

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

    private val ISO_DATE_REGEX = Regex("""^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$""")
    private val DISPLAY_DIMS_REGEX = Regex("""^\d+x\d+$""")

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
        val noFrac = trimmed.replace(Regex("""\.\d+"""), "")
        return if (ISO_DATE_REGEX.matches(noFrac)) noFrac else null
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
        appendedFiles: List<AppendedFile> = emptyList()
    ): List<String> {
        val args = mutableListOf("-o", outputPath)

        if (segmentTitle.isNotBlank()) {
            args += listOf("--title", segmentTitle.trim())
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
                val lang = track.language.trim().ifBlank { "und" }
                args += listOf("--language", "$localId:$lang")
                if (track.name.isNotBlank()) {
                    args += listOf("--track-name", "$localId:${track.name.trim()}")
                }
                args += listOf("--default-track-flag", "$localId:${if (track.defaultTrack) "yes" else "no"}")
                args += listOf("--forced-display-flag", "$localId:${if (track.forcedTrack) "yes" else "no"}")
                args += listOf("--track-enabled-flag", "$localId:${if (track.trackEnabledFlag) "yes" else "no"}")
                args += listOf("--commentary-flag", "$localId:${if (track.commentaryFlag) "yes" else "no"}")
                args += listOf("--hearing-impaired-flag", "$localId:${if (track.hearingImpairedFlag) "yes" else "no"}")

                val stretchClean = track.stretchFactor.trim()
                if (track.delayMs != 0 || stretchClean.isNotEmpty()) {
                    val stretchPart = if (stretchClean.isNotEmpty()) ",$stretchClean" else ""
                    args += listOf("--sync", "$localId:${track.delayMs}$stretchPart")
                }

                if (track.compression == "none" || track.compression == "zlib") {
                    args += listOf("--compression", "$localId:${track.compression}")
                }

                val dispDims = track.displayDimensions?.trim().orEmpty()
                if (track.type == "video" &&
                    DISPLAY_DIMS_REGEX.matches(dispDims) &&
                    dispDims != track.pixelDimensions?.trim()
                ) {
                    args += listOf("--display-dimensions", "$localId:$dispDims")
                }
            }

            args += listOf("(", sourcePath, ")")

            if (isPrimary && appendedFiles.isNotEmpty()) {
                appendedFiles.forEach { part ->
                    args += "+"
                    if (videoIds.isNotEmpty()) args += listOf("--video-tracks", videoIds.joinToString(","))
                    else args += "--no-video"
                    if (audioIds.isNotEmpty()) args += listOf("--audio-tracks", audioIds.joinToString(","))
                    else args += "--no-audio"
                    if (subIds.isNotEmpty()) args += listOf("--subtitle-tracks", subIds.joinToString(","))
                    else args += "--no-subtitles"
                    if (stripExistingChapters || !chaptersXmlPath.isNullOrBlank()) {
                        args += "--no-chapters"
                    }
                    args += part.path
                }
            }
        }

        // External attachments (global options with explicit clean display name)
        attachments.filter { it.isExternal && it.enabled && !it.localPath.isNullOrBlank() }.forEach { att ->
            if (att.fileName.isNotBlank()) {
                args += listOf("--attachment-name", att.fileName)
            }
            if (att.description.isNotBlank()) {
                args += listOf("--attachment-description", att.description)
            }
            if (att.contentType.isNotBlank()) {
                args += listOf("--attachment-mime-type", att.contentType)
            }
            args += listOf("--attach-file", att.localPath!!)
        }

        if (!chaptersXmlPath.isNullOrBlank()) {
            args += listOf("--chapters", chaptersXmlPath)
        }

        // Output splitting
        if (splitConfig.mode != SplitMode.NONE) {
            val splitSpec = when (splitConfig.mode) {
                SplitMode.CHAPTERS -> "chapters:all"
                else -> {
                    val cleanVal = splitConfig.value.trim()
                    if (cleanVal.isNotEmpty()) "${splitConfig.mode.flag}:$cleanVal" else null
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
            "$fIdx:${track.sourceTrackId}"
        }
        if (trackOrder.size > 1) {
            args += listOf("--track-order", trackOrder.joinToString(","))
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
                args += "${t.sourceTrackId}:$cleanOut/${safeBase}_track${t.sourceTrackId}_$lang.$ext"
            }
        }

        if (selectedAttachments.isNotEmpty()) {
            args += "attachments"
            selectedAttachments.forEach { a ->
                val safeAtt = a.fileName.replace('/', '_').replace('\\', '_').ifBlank { "attachment_${a.id}" }
                args += "${a.id}:$cleanOut/$safeAtt"
            }
        }

        if (extractChapters) {
            args += "chapters"
            if (chaptersSimpleOgm) {
                args += listOf("-s", "$cleanOut/${safeBase}_chapters.txt")
            } else {
                args += "$cleanOut/${safeBase}_chapters.xml"
            }
        }

        if (extractTags) {
            args += listOf("tags", "$cleanOut/${safeBase}_tags.xml")
        }

        if (extractCuesheet) {
            args += listOf("cuesheet", "$cleanOut/$safeBase.cue")
        }

        val tsTargets = if (selectedTracks.isNotEmpty()) selectedTracks else allInternalTracks
        if (extractTimestampsV2 && tsTargets.isNotEmpty()) {
            args += "timestamps_v2"
            tsTargets.forEach { t ->
                args += "${t.sourceTrackId}:$cleanOut/${safeBase}_track${t.sourceTrackId}_timestamps.txt"
            }
        }

        return args
    }

    fun buildPropEditArgs(
        inputPath: String,
        segmentTitle: String?,
        dateUtc: String? = null,
        tracks: List<EditableTrack>,
        chaptersXmlPath: String? = null,
        removeChapters: Boolean = false,
        removeTags: Boolean = false,
        deleteAttachmentIds: List<Int> = emptyList()
    ): List<String> {
        val args = mutableListOf(inputPath)
        val infoArgs = mutableListOf<String>()
        if (segmentTitle != null) {
            val trimmed = segmentTitle.trim()
            if (trimmed.isNotEmpty()) {
                infoArgs += listOf("--set", "title=$trimmed")
            } else {
                infoArgs += listOf("--delete", "title")
            }
        }
        val cleanDate = sanitizeIsoDate(dateUtc)
        if (cleanDate != null) {
            infoArgs += listOf("--set", "date=$cleanDate")
        }
        if (infoArgs.isNotEmpty()) {
            args += listOf("--edit", "info") + infoArgs
        }

        tracks.filterNot { it.isExternal }.forEachIndexed { idx, track ->
            val trackSelector = if (track.trackNumber > 0) track.trackNumber else idx + 1
            val lang = track.language.trim().ifBlank { "und" }
            val trackArgs = mutableListOf(
                "--edit", "track:@$trackSelector",
                "--set", "language=$lang",
                "--set", "flag-default=${if (track.defaultTrack) 1 else 0}",
                "--set", "flag-forced=${if (track.forcedTrack) 1 else 0}",
                "--set", "flag-enabled=${if (track.trackEnabledFlag) 1 else 0}",
                "--set", "flag-commentary=${if (track.commentaryFlag) 1 else 0}",
                "--set", "flag-hearing-impaired=${if (track.hearingImpairedFlag) 1 else 0}"
            )
            if (track.name.isNotBlank()) {
                trackArgs += listOf("--set", "name=${track.name.trim()}")
            } else {
                trackArgs += listOf("--delete", "name")
            }
            args += trackArgs
        }

        deleteAttachmentIds.distinct().forEach { id ->
            args += listOf("--delete-attachment", id.toString())
        }

        if (removeTags) {
            args += listOf("--tags", "all:")
        }

        if (removeChapters) {
            args += listOf("--chapters", "")
        } else if (chaptersXmlPath != null) {
            args += listOf("--chapters", chaptersXmlPath)
        }

        return args
    }

    fun normalizeChapterTimestamp(raw: String): String {
        val trimmed = raw.trim().ifBlank { "00:00:00.000" }
        val parts = trimmed.split(".", limit = 2)
        val hms = parts[0]
        val frac = if (parts.size == 2) {
            parts[1].filter { it.isDigit() }.take(9).padEnd(9, '0')
        } else {
            "000000000"
        }
        return "$hms.$frac"
    }

    fun serializeChaptersXml(chapters: List<EditableChapter>): String {
        val atoms = chapters.joinToString("\n") { ch ->
            val escaped = ch.title
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
            val startTs = normalizeChapterTimestamp(ch.startTime)
            val endTs = normalizeChapterTimestamp(ch.endTime)
            val lang = ch.language.trim().ifBlank { "eng" }
            """    <ChapterAtom>
      <ChapterUID>${ch.uid}</ChapterUID>
      <ChapterTimeStart>$startTs</ChapterTimeStart>
      <ChapterTimeEnd>$endTs</ChapterTimeEnd>
      <ChapterFlagHidden>${if (ch.hidden) 1 else 0}</ChapterFlagHidden>
      <ChapterFlagEnabled>${if (ch.enabled) 1 else 0}</ChapterFlagEnabled>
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
        val atomRegex = Regex("""<ChapterAtom>(.*?)</ChapterAtom>""", setOf(RegexOption.DOT_MATCHES_ALL))
        fun tagValue(block: String, tag: String): String? =
            Regex("""<$tag>(.*?)</$tag>""", setOf(RegexOption.DOT_MATCHES_ALL))
                .find(block)?.groupValues?.get(1)?.trim()

        fun shortenTs(raw: String?): String {
            val s = raw?.trim().orEmpty()
            if (s.isEmpty()) return "00:00:00.000"
            val parts = s.split(".", limit = 2)
            return if (parts.size == 2) {
                "${parts[0]}.${parts[1].take(3).padEnd(3, '0')}"
            } else {
                "$s.000"
            }
        }

        return atomRegex.findAll(xml).mapIndexed { idx, match ->
            val block = match.groupValues[1]
            val uid = tagValue(block, "ChapterUID")?.toLongOrNull() ?: (System.currentTimeMillis() + idx)
            val start = shortenTs(tagValue(block, "ChapterTimeStart"))
            val end = shortenTs(tagValue(block, "ChapterTimeEnd") ?: start)
            val title = (tagValue(block, "ChapterString") ?: "Chapter ${idx + 1}")
                .replace("&amp;", "&")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
            val lang = tagValue(block, "ChapterLanguage")?.ifBlank { "eng" } ?: "eng"
            val hidden = tagValue(block, "ChapterFlagHidden") == "1"
            val enabled = tagValue(block, "ChapterFlagEnabled") != "0"
            EditableChapter(
                uid = uid,
                startTime = start,
                endTime = end,
                title = title,
                language = lang,
                hidden = hidden,
                enabled = enabled
            )
        }.toList()
    }

    fun parseOgmChapters(text: String): List<EditableChapter> {
        if (text.isBlank()) return emptyList()
        val timeRegex = Regex("""^CHAPTER(\d+)=(.+)$""", RegexOption.IGNORE_CASE)
        val nameRegex = Regex("""^CHAPTER(\d+)NAME=(.*)$""", RegexOption.IGNORE_CASE)
        val times = linkedMapOf<Int, String>()
        val names = linkedMapOf<Int, String>()

        text.lineSequence().forEach { rawLine ->
            val line = rawLine.trim().removePrefix("\uFEFF")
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
            val title = names[key]?.ifBlank { null } ?: "Chapter ${pos + 1}"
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
