package com.mkvstudio.android.core.engine

import com.mkvstudio.android.data.model.AppendedFile
import com.mkvstudio.android.data.model.EditableAttachment
import com.mkvstudio.android.data.model.EditableChapter
import com.mkvstudio.android.data.model.EditableTrack
import com.mkvstudio.android.data.model.GlobalTagFields
import com.mkvstudio.android.data.model.PropEditAttachmentOp
import com.mkvstudio.android.data.model.PropEditAttachmentOpType
import com.mkvstudio.android.data.model.SplitConfig
import com.mkvstudio.android.data.model.SplitMode
import com.mkvstudio.android.data.model.TrackHeaderSnapshot
import com.mkvstudio.android.data.model.TrackStatsAction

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

    private val HEX_UID_REGEX = Regex("""^(?:0x)?[0-9a-fA-F]{32}$""")

    fun sanitizeHexUid(raw: String?): String? {
        val cleaned = raw?.trim()?.replace(" ", "")?.replace("-", "") ?: return null
        if (cleaned.isEmpty()) return null
        if (!HEX_UID_REGEX.matches(cleaned)) return null
        return if (cleaned.startsWith("0x", ignoreCase = true)) cleaned else "0x$cleaned"
    }

    fun shellQuoteArg(arg: String): String {
        if (arg.isEmpty()) return "\"\""
        if (arg.none { it.isWhitespace() || it == '"' || it == '\'' || it == '\\' }) return arg
        val escaped = arg.replace("\\", "\\\\").replace("\"", "\\\"")
        return "\"$escaped\""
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
                c == '\\' && !inSingle && i + 1 < raw.length -> {
                    i++
                    cur.append(raw[i])
                }
                c == '\'' && !inDouble -> inSingle = !inSingle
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
                    args += listOf("--track-name", "$localId:${track.name.trim()}")
                }
                args += listOf("--default-track-flag", "$localId:${if (track.defaultTrack) "yes" else "no"}")
                args += listOf("--forced-display-flag", "$localId:${if (track.forcedTrack) "yes" else "no"}")
                args += listOf("--track-enabled-flag", "$localId:${if (track.trackEnabledFlag) "yes" else "no"}")
                args += listOf("--commentary-flag", "$localId:${if (track.commentaryFlag) "yes" else "no"}")
                args += listOf("--hearing-impaired-flag", "$localId:${if (track.hearingImpairedFlag) "yes" else "no"}")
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
                    args += listOf("--sync", "$localId:${track.delayMs}$stretchPart")
                }

                if (track.compression == "none" || track.compression == "zlib") {
                    args += listOf("--compression", "$localId:${track.compression}")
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
                    args += listOf("--sub-charset", "$localId:${track.subCharset.trim()}")
                }

                if (track.type == "video") {
                    val dispDims = track.displayDimensions?.trim().orEmpty()
                    if (DISPLAY_DIMS_REGEX.matches(dispDims) && dispDims != track.pixelDimensions?.trim()) {
                        args += listOf("--display-dimensions", "$localId:$dispDims")
                    }
                    if (track.defaultDuration.isNotBlank()) {
                        args += listOf("--default-duration", "$localId:${track.defaultDuration.trim()}")
                    }
                    if (track.cropLeft > 0 || track.cropTop > 0 || track.cropRight > 0 || track.cropBottom > 0) {
                        args += listOf("--cropping", "$localId:${track.cropLeft},${track.cropTop},${track.cropRight},${track.cropBottom}")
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
                    if (track.maxLuminance.isNotBlank()) args += listOf("--max-luminance", "$localId:${track.maxLuminance.trim()}")
                    if (track.minLuminance.isNotBlank()) args += listOf("--min-luminance", "$localId:${track.minLuminance.trim()}")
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
                args += "${t.sourceTrackId}:$cleanOut/${safeBase}_track${t.sourceTrackId}_$lang.$ext"
            }
        }

        if (selectedAttachments.isNotEmpty()) {
            args += "attachments"
            val usedNames = mutableSetOf<String>()
            selectedAttachments.forEach { a ->
                val cleaned = a.fileName
                    .replace(Regex("[/\\\\:*?\"<>|]"), "_")
                    .filter { it.code >= 0x20 }
                    .trim()
                    .trimStart('.')
                    .ifBlank { "attachment_${a.id}" }
                var safeAtt = cleaned
                var suffix = 2
                while (!usedNames.add(safeAtt.lowercase())) {
                    val dot = cleaned.lastIndexOf('.')
                    safeAtt = if (dot > 0) {
                        "${cleaned.substring(0, dot)}_${suffix}${cleaned.substring(dot)}"
                    } else {
                        "${cleaned}_${suffix}"
                    }
                    suffix++
                }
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
                trackOps += listOf("--set", "flag-default=${if (track.defaultTrack) 1 else 0}")
            }
            if (orig == null || track.forcedTrack != orig.forcedTrack) {
                trackOps += listOf("--set", "flag-forced=${if (track.forcedTrack) 1 else 0}")
            }
            if (orig == null || track.trackEnabledFlag != orig.trackEnabledFlag) {
                trackOps += listOf("--set", "flag-enabled=${if (track.trackEnabledFlag) 1 else 0}")
            }
            if (orig == null || track.commentaryFlag != orig.commentaryFlag) {
                trackOps += listOf("--set", "flag-commentary=${if (track.commentaryFlag) 1 else 0}")
            }
            if (orig == null || track.hearingImpairedFlag != orig.hearingImpairedFlag) {
                trackOps += listOf("--set", "flag-hearing-impaired=${if (track.hearingImpairedFlag) 1 else 0}")
            }
            if (orig == null || track.originalFlag != orig.originalFlag) {
                trackOps += listOf("--set", "flag-original=${if (track.originalFlag) 1 else 0}")
            }
            if (orig == null || track.visualImpairedFlag != orig.visualImpairedFlag) {
                trackOps += listOf("--set", "flag-visual-impaired=${if (track.visualImpairedFlag) 1 else 0}")
            }
            if (orig == null || track.textDescriptionsFlag != orig.textDescriptionsFlag) {
                trackOps += listOf("--set", "flag-text-descriptions=${if (track.textDescriptionsFlag) 1 else 0}")
            }

            if (track.languageIetf.trim() != orig?.languageIetf?.trim().orEmpty()) {
                if (track.languageIetf.isNotBlank()) {
                    trackOps += listOf("--set", "language-ietf=${track.languageIetf.trim()}")
                } else if (!orig?.languageIetf.isNullOrBlank()) {
                    trackOps += listOf("--delete", "language-ietf")
                }
            }
            if (orig == null || track.name.trim() != orig.name.trim()) {
                if (track.name.isNotBlank()) {
                    trackOps += listOf("--set", "name=${track.name.trim()}")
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
                            trackOps += listOf("--set", "display-width=${parts[0]}")
                            trackOps += listOf("--set", "display-height=${parts[1]}")
                        }
                    } else if (dispDims.isEmpty() && origDispDims.isNotEmpty()) {
                        trackOps += listOf("--delete", "display-width")
                        trackOps += listOf("--delete", "display-height")
                    }
                }
                if (track.cropLeft != (orig?.cropLeft ?: 0)) {
                    trackOps += listOf("--set", "pixel-crop-left=${track.cropLeft}")
                }
                if (track.cropTop != (orig?.cropTop ?: 0)) {
                    trackOps += listOf("--set", "pixel-crop-top=${track.cropTop}")
                }
                if (track.cropRight != (orig?.cropRight ?: 0)) {
                    trackOps += listOf("--set", "pixel-crop-right=${track.cropRight}")
                }
                if (track.cropBottom != (orig?.cropBottom ?: 0)) {
                    trackOps += listOf("--set", "pixel-crop-bottom=${track.cropBottom}")
                }
                if (track.stereoMode != orig?.stereoMode) {
                    if (track.stereoMode != null) trackOps += listOf("--set", "stereo-mode=${track.stereoMode}")
                    else if (orig?.stereoMode != null) trackOps += listOf("--delete", "stereo-mode")
                }
                if (track.colourMatrix != orig?.colourMatrix) {
                    if (track.colourMatrix != null) trackOps += listOf("--set", "colour-matrix-coefficients=${track.colourMatrix}")
                    else if (orig?.colourMatrix != null) trackOps += listOf("--delete", "colour-matrix-coefficients")
                }
                if (track.colourRange != orig?.colourRange) {
                    if (track.colourRange != null) trackOps += listOf("--set", "colour-range=${track.colourRange}")
                    else if (orig?.colourRange != null) trackOps += listOf("--delete", "colour-range")
                }
                if (track.colourTransfer != orig?.colourTransfer) {
                    if (track.colourTransfer != null) trackOps += listOf("--set", "colour-transfer-characteristics=${track.colourTransfer}")
                    else if (orig?.colourTransfer != null) trackOps += listOf("--delete", "colour-transfer-characteristics")
                }
                if (track.colourPrimaries != orig?.colourPrimaries) {
                    if (track.colourPrimaries != null) trackOps += listOf("--set", "colour-primaries=${track.colourPrimaries}")
                    else if (orig?.colourPrimaries != null) trackOps += listOf("--delete", "colour-primaries")
                }
                if (track.maxCll != orig?.maxCll) {
                    if (track.maxCll != null) trackOps += listOf("--set", "max-content-light=${track.maxCll}")
                    else if (orig?.maxCll != null) trackOps += listOf("--delete", "max-content-light")
                }
                if (track.maxFall != orig?.maxFall) {
                    if (track.maxFall != null) trackOps += listOf("--set", "max-frame-light=${track.maxFall}")
                    else if (orig?.maxFall != null) trackOps += listOf("--delete", "max-frame-light")
                }
                if (track.maxLuminance.trim() != orig?.maxLuminance.orEmpty().trim()) {
                    if (track.maxLuminance.isNotBlank()) trackOps += listOf("--set", "max-luminance=${track.maxLuminance.trim()}")
                    else if (!orig?.maxLuminance.isNullOrBlank()) trackOps += listOf("--delete", "max-luminance")
                }
                if (track.minLuminance.trim() != orig?.minLuminance.orEmpty().trim()) {
                    if (track.minLuminance.isNotBlank()) trackOps += listOf("--set", "min-luminance=${track.minLuminance.trim()}")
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
            .filter { ch -> ch == '\n' || ch == '\r' || ch == '\t' || ch.code >= 0x20 }
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;")
            .replace("'", "&apos;")
        val pairs = buildList {
            if (fields.title.isNotBlank()) add("TITLE" to fields.title.trim())
            if (fields.director.isNotBlank()) add("DIRECTOR" to fields.director.trim())
            if (fields.dateReleased.isNotBlank()) add("DATE_RELEASED" to fields.dateReleased.trim())
            if (fields.imdb.isNotBlank()) add("IMDB" to fields.imdb.trim())
            if (fields.summary.isNotBlank()) add("SUMMARY" to fields.summary.trim())
        }
        val simpleTags = pairs.joinToString("\n") { (k, v) ->
            """    <Simple>
      <Name>$k</Name>
      <String>${esc(v)}</String>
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
        .filter { ch -> ch == '\n' || ch == '\r' || ch == '\t' || ch.code >= 0x20 }
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\"", "&quot;")
        .replace("'", "&apos;")

    private fun unescapeXml(s: String): String {
        val noCdata = s.replace(Regex("<!\\[CDATA\\[(.*?)\\]\\]>", RegexOption.DOT_MATCHES_ALL)) { it.groupValues[1] }
        val decodedNums = noCdata.replace(Regex("&#(x[0-9a-fA-F]+|\\d+);")) { m ->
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
            .replace("&quot;", "\"")
            .replace("&gt;", ">")
            .replace("&lt;", "<")
            .replace("&amp;", "&")
            .trim()
    }

    private val CHAPTER_TS_REGEX = Regex("""^(\d{1,3}):([0-5]?\d):([0-5]?\d)(?:\.(\d{1,9}))?$""")

    fun isValidChapterTimestamp(raw: String): Boolean {
        return CHAPTER_TS_REGEX.matches(raw.trim())
    }

    fun parseGlobalTagsXml(xml: String): GlobalTagFields {
        if (xml.isBlank()) return GlobalTagFields()
        val tagBlockRegex = Regex("<Tag(?:\\s[^>]*)?>(.*?)</Tag>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
        val nonGlobalTargetRegex = Regex("<(?:TrackUID|ChapterUID|EditionUID|AttachmentUID)(?:\\s[^>]*)?>", RegexOption.IGNORE_CASE)
        val nameRegex = Regex("<Name(?:\\s[^>]*)?>(.*?)</Name>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
        val stringRegex = Regex("<String(?:\\s[^>]*)?>(.*?)</String>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
        val simpleTokenRegex = Regex("</?Simple(?:\\s[^>]*)?>", RegexOption.IGNORE_CASE)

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
                            Regex("<Simple(?:\\s[^>]*)?>.*?</Simple>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE)),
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
            "CHAPTER$num=${ch.startTime}\nCHAPTER${num}NAME=${ch.title}"
        }.joinToString("\n")
    }

    fun parseYoutubeTimestamps(raw: String, totalDurationSec: Long = 0L): List<EditableChapter> {
        val lineRegex = Regex("""^\s*(?:\[)?(\d{1,2}:\d{2}(?::\d{2})?)(?:\.(\d{1,3}))?(?:\])?\s*[-–—:|]?\s*(.+?)\s*$""")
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
            val title = m.groupValues[3].trim().ifBlank { "Chapter ${entries.size + 1}" }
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
        val atoms = chapters.joinToString("\n") { ch ->
            val escaped = escapeXml(ch.title)
            val startTs = normalizeChapterTimestamp(ch.startTime)
            val endTs = normalizeChapterTimestamp(ch.endTime)
            val lang = escapeXml(ch.language.trim().ifBlank { "eng" })
            val uidUnsigned = ch.uid.toULong().toString()
            """    <ChapterAtom>
      <ChapterUID>$uidUnsigned</ChapterUID>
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
        val atomTokenRegex = Regex("</?ChapterAtom(?:\\s[^>]*)?>", RegexOption.IGNORE_CASE)
        fun tagValue(block: String, tag: String): String? =
            Regex("""<$tag(?:\s[^>]*)?>(.*?)</$tag>""", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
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
                        Regex("<ChapterAtom(?:\\s[^>]*)?>.*?</ChapterAtom>", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE)),
                        ""
                    )
                    val idx = result.size
                    val rawUid = tagValue(flatBlock, "ChapterUID")
                    var uid = rawUid?.toULongOrNull()?.toLong() ?: (System.currentTimeMillis() + idx)
                    while (!usedUids.add(uid)) uid++
                    val start = shortenTs(tagValue(flatBlock, "ChapterTimeStart"))
                    val end = shortenTs(tagValue(flatBlock, "ChapterTimeEnd") ?: start)
                    val title = unescapeXml(tagValue(flatBlock, "ChapterString") ?: "Chapter ${idx + 1}")
                        .ifBlank { "Chapter ${idx + 1}" }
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
