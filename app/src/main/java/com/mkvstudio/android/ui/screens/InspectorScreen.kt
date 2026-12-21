package com.mkvstudio.android.ui.screens

import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.theme.StudioMonoFont
import com.mkvstudio.android.viewmodel.MkvStudioUiState
import java.util.Locale

private data class InspectorRowItem(
    val label: String,
    val value: String,
    val monospace: Boolean = false
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun InspectorScreen(
    state: MkvStudioUiState,
    scrollState: ScrollState,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val clipboard = LocalClipboardManager.current

    if (state.activeFilePath == null) {
        EmptyToolPlaceholder(
            icon = StudioIcons.Database,
            title = "Container & EBML Inspector",
            subtitle = "Inspect structured container metadata, elementary stream details, attachments, chapters, and the raw mkvinfo EBML element tree.",
            onOpenFile = onOpenFile
        )
        return
    }

    var viewMode by remember { mutableStateOf("structured") }
    var searchQuery by remember { mutableStateOf("") }
    var copiedFeedback by remember { mutableStateOf(false) }

    LaunchedEffect(copiedFeedback) {
        if (copiedFeedback) {
            kotlinx.coroutines.delay(1600)
            copiedFeedback = false
        }
    }

    val videoBytes = remember(state.tracks) { state.tracks.filter { it.type == "video" }.sumOf { it.sizeBytes ?: 0L } }
    val audioBytes = remember(state.tracks) { state.tracks.filter { it.type == "audio" }.sumOf { it.sizeBytes ?: 0L } }
    val subBytes = remember(state.tracks) { state.tracks.filter { it.type == "subtitles" }.sumOf { it.sizeBytes ?: 0L } }
    val attBytes = remember(state.attachments) { state.attachments.sumOf { it.sizeBytes } }

    val containerRows = remember(
        state.activeFileName,
        state.segmentTitle,
        state.containerType,
        state.durationSeconds,
        state.fileSizeBytes,
        state.muxingApp,
        state.writingApp,
        state.dateUtc,
        state.segmentUid,
        state.globalTagsCount
    ) {
        buildList {
            add(InspectorRowItem("File Name", state.activeFileName, monospace = true))
            if (state.segmentTitle.isNotBlank()) add(InspectorRowItem("Segment Title", state.segmentTitle))
            add(InspectorRowItem("Container Format", state.containerType.ifBlank { "Matroska" }))
            if (state.durationSeconds > 0L) add(InspectorRowItem("Duration", formatDuration(state.durationSeconds), monospace = true))
            if (state.fileSizeBytes > 0L) add(InspectorRowItem("File Size", formatBytes(state.fileSizeBytes), monospace = true))
            if (state.muxingApp.isNotBlank()) add(InspectorRowItem("Muxing App", state.muxingApp, monospace = true))
            if (state.writingApp.isNotBlank()) add(InspectorRowItem("Writing App", state.writingApp, monospace = true))
            if (state.dateUtc.isNotBlank()) add(InspectorRowItem("Date UTC", state.dateUtc, monospace = true))
            if (state.segmentUid.isNotBlank()) add(InspectorRowItem("Segment UID", state.segmentUid, monospace = true))
            if (state.globalTagsCount > 0) add(InspectorRowItem("Global Tags", "${state.globalTagsCount} entries", monospace = true))
        }
    }

    val q = searchQuery.trim()

    val filteredContainerRows = remember(containerRows, q) {
        if (q.isEmpty()) containerRows
        else containerRows.filter { it.label.contains(q, true) || it.value.contains(q, true) }
    }
    val filteredTracks = remember(state.tracks, q) {
        if (q.isEmpty()) state.tracks
        else state.tracks.filter { tr ->
            tr.name.contains(q, true) ||
                tr.codec.contains(q, true) ||
                tr.codecId.contains(q, true) ||
                tr.language.contains(q, true) ||
                tr.type.contains(q, true) ||
                (tr.pixelDimensions?.contains(q, true) == true) ||
                (tr.displayDimensions?.contains(q, true) == true) ||
                "#${tr.sourceTrackId}".contains(q, true)
        }
    }
    val filteredAttachments = remember(state.attachments, q) {
        if (q.isEmpty()) state.attachments
        else state.attachments.filter { att ->
            att.fileName.contains(q, true) ||
                att.contentType.contains(q, true) ||
                att.description.contains(q, true)
        }
    }
    val filteredChapters = remember(state.chapters, q) {
        if (q.isEmpty()) state.chapters
        else state.chapters.filter { ch ->
            ch.title.contains(q, true) ||
                ch.startTime.contains(q, true) ||
                ch.endTime.contains(q, true) ||
                ch.language.contains(q, true)
        }
    }

    val structuredMatchCount = filteredContainerRows.size + filteredTracks.size + filteredAttachments.size + filteredChapters.size

    val rawEbmlText = state.ebmlTreeDump.ifBlank { "No EBML tree data available." }
    val filteredEbmlPair = remember(rawEbmlText, q) {
        if (q.isEmpty()) {
            rawEbmlText.take(18000) to null
        } else {
            val matched = rawEbmlText.lineSequence()
                .filter { it.contains(q, ignoreCase = true) }
                .take(220)
                .toList()
            val body = if (matched.isEmpty()) "No matching EBML elements for \"$q\"." else matched.joinToString("\n")
            body to "${matched.size} matches"
        }
    }

    val structuredReportText = remember(containerRows, state.tracks, state.attachments, state.chapters) {
        buildString {
            appendLine("=== Container & Segment ===")
            containerRows.forEach { appendLine("${it.label}: ${it.value}") }
            appendLine()
            appendLine("=== Media Streams (${state.tracks.size}) ===")
            state.tracks.forEach { tr ->
                val details = buildList {
                    add(tr.type.uppercase())
                    add(tr.codec)
                    if (tr.codecId.isNotBlank()) add(tr.codecId)
                    add(tr.language.uppercase())
                    tr.pixelDimensions?.let { add(it) }
                    tr.audioChannels?.let { ch ->
                        val hz = tr.audioSamplingFrequency?.let { " ${it / 1000.0}kHz" } ?: ""
                        add("${ch}ch$hz")
                    }
                    tr.sizeBytes?.let { add(formatBytes(it)) }
                }.joinToString(" · ")
                appendLine("#${tr.sourceTrackId} ${tr.name.ifBlank { tr.codec }} — $details")
            }
            if (state.attachments.isNotEmpty()) {
                appendLine()
                appendLine("=== Attachments (${state.attachments.size}) ===")
                state.attachments.forEach { att ->
                    appendLine("${att.fileName} (${att.contentType}, ${formatBytes(att.sizeBytes)})")
                }
            }
            if (state.chapters.isNotEmpty()) {
                appendLine()
                appendLine("=== Chapters (${state.chapters.size}) ===")
                state.chapters.forEachIndexed { idx, ch ->
                    appendLine("${String.format(Locale.US, "%02d", idx + 1)}. ${ch.title} [${ch.startTime} → ${ch.endTime}]")
                }
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(scrollState)
            .padding(start = 14.dp, end = 14.dp, top = 8.dp, bottom = bottomNavInset + 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 2x3 Media Spec Grid + Visual Composition Breakdown (Hero Accent Card)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heroAccentCard(shape = CardShape24)
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = "Container Specification",
                style = MaterialTheme.typography.titleMedium,
                color = cs.onSurface
            )
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SpecTile("Container", state.containerType.ifBlank { "—" }, Modifier.weight(1f))
                SpecTile("Duration", formatDuration(state.durationSeconds), Modifier.weight(1f))
                SpecTile("File Size", formatBytes(state.fileSizeBytes), Modifier.weight(1f))
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SpecTile("Tracks", state.tracks.size.toString(), Modifier.weight(1f))
                SpecTile("Attachments", state.attachments.size.toString(), Modifier.weight(1f))
                SpecTile(
                    "Chapters",
                    (if (state.chaptersModified) state.chapters.size else maxOf(state.sourceChapterCount, state.chapters.size)).toString(),
                    Modifier.weight(1f)
                )
            }
            ContainerCompositionBar(
                videoBytes = videoBytes,
                audioBytes = audioBytes,
                subtitleBytes = subBytes,
                attachmentBytes = attBytes
            )
        }

        // Optional Advanced Feature: Container Health Audit Card
        if (state.advancedSettings.healthAuditAndChapterToolsEnabled) {
            val sp = com.mkvstudio.android.ui.theme.LocalStreamPalette.current
            val auditFindings = remember(state.tracks, state.segmentTitle, state.isMatroskaContainer) {
                buildList<Pair<String, String>> {
                    if (!state.isMatroskaContainer) {
                        add("Non-Matroska Container" to "Remux to MKV to unlock in-place header/chapter patching and stream extraction.")
                    }
                    val defaultAudio = state.tracks.count { it.type == "audio" && it.defaultTrack }
                    if (defaultAudio > 1) {
                        add("Multiple Default Audio Tracks ($defaultAudio)" to "Some players pick unpredictably. Keep only one audio track marked Default.")
                    }
                    val defaultSubs = state.tracks.count { it.type == "subtitles" && it.defaultTrack }
                    if (defaultSubs > 1) {
                        add("Multiple Default Subtitles ($defaultSubs)" to "Keep a single Default subtitle track or mark forced tracks as Forced.")
                    }
                    if (state.isMatroskaContainer && state.tracks.any { it.sizeBytes == null || it.isSizeEstimated }) {
                        add("Missing Track Statistics Tags" to "Run Update Stats in Edit → Headers so Plex/Jellyfin show exact stream bitrates.")
                    }
                    if (state.segmentTitle.isBlank()) {
                        add("Missing Segment Title" to "Set a clean Segment Title in Edit → Headers for better library display.")
                    }
                    val undCount = state.tracks.count { it.language.equals("und", ignoreCase = true) }
                    if (undCount > 0) {
                        add("$undCount Undetermined Language Track${if (undCount == 1) "" else "s"}" to "Assign ISO 639-2 / BCP 47 language codes so players auto-select preferred streams.")
                    }
                }
            }
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CardShape20)
                    .background(cs.surfaceContainer)
                    .border(
                        1.dp,
                        if (auditFindings.isEmpty()) sp.successFg.copy(alpha = 0.35f) else sp.warningFg.copy(alpha = 0.4f),
                        CardShape20
                    )
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Container Health Audit",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface
                    )
                    MicroChip(
                        label = if (auditFindings.isEmpty()) "ALL OK" else "${auditFindings.size} NOTICE${if (auditFindings.size == 1) "" else "S"}",
                        tintBg = if (auditFindings.isEmpty()) sp.successBg else sp.warningBg,
                        tintFg = if (auditFindings.isEmpty()) sp.successFg else sp.warningFg
                    )
                }
                if (auditFindings.isEmpty()) {
                    Text(
                        text = "Track flags, language tags, segment title, and stream statistics all look healthy.",
                        style = MaterialTheme.typography.bodySmall,
                        color = sp.successFg
                    )
                } else {
                    auditFindings.forEach { (title, detail) ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(sp.warningBg)
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.Top
                        ) {
                            Icon(StudioIcons.Warning, null, tint = sp.warningFg, modifier = Modifier.size(14.dp).padding(top = 2.dp))
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text(title, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = sp.warningFg)
                                Text(detail, style = MaterialTheme.typography.bodySmall, color = sp.warningFg.copy(alpha = 0.9f))
                            }
                        }
                    }
                }
            }
        }

        // Connected Morphing ButtonGroup (Structured | EBML Tree) + One-Tap Copy
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            ExpressiveConnectedButtonGroup(
                items = listOf("Structured", "EBML Tree"),
                selectedIndex = if (viewMode == "structured") 0 else 1,
                onSelect = { idx -> viewMode = if (idx == 0) "structured" else "ebml" },
                modifier = Modifier.weight(1f)
            )
            Row(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(if (copiedFeedback) cs.primaryContainer else cs.surfaceContainerHigh)
                    .border(1.dp, cardHairlineColor(), CircleShape)
                    .expressivePressClickable(pressedScale = 0.94f) {
                        val payload = if (viewMode == "structured") structuredReportText else rawEbmlText
                        clipboard.setText(AnnotatedString(payload))
                        copiedFeedback = true
                    }
                    .padding(horizontal = 12.dp, vertical = 8.5.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                Icon(
                    imageVector = StudioIcons.Copy,
                    contentDescription = "Copy",
                    tint = if (copiedFeedback) cs.onPrimaryContainer else cs.onSurfaceVariant,
                    modifier = Modifier.size(14.dp)
                )
                Text(
                    text = if (copiedFeedback) "Copied" else "Copy",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = if (copiedFeedback) cs.onPrimaryContainer else cs.onSurfaceVariant
                )
            }
        }

        // Material 3 Expressive Instant Search Pill
        ExpressiveSearchPill(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = "Filter codec, language, resolution, tag...",
            matchSummary = if (q.isEmpty()) null else {
                if (viewMode == "structured") "$structuredMatchCount matches" else filteredEbmlPair.second
            }
        )

        if (viewMode == "structured") {
            if (q.isNotEmpty() && structuredMatchCount == 0) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(CardShape20)
                        .background(cs.surfaceContainer)
                        .border(1.dp, cardHairlineColor(), CardShape20)
                        .padding(20.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "No matching container fields or streams for \"$q\".",
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.onSurfaceVariant
                    )
                }
            } else {
                // 1. Container & Segment Metadata Stack
                if (filteredContainerRows.isNotEmpty()) {
                    InspectorSectionHeader("Container & Segment", "${filteredContainerRows.size}")
                    Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                        filteredContainerRows.forEachIndexed { idx, row ->
                            val shape = segmentedItemShape(idx, filteredContainerRows.size, outer = 20.dp, inner = 5.dp)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .background(cs.surfaceContainer)
                                    .border(1.dp, cardHairlineColor(), shape)
                                    .padding(horizontal = 13.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Text(
                                    text = row.label,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = cs.onSurfaceVariant,
                                    modifier = Modifier.width(104.dp),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = row.value,
                                    style = if (row.monospace) {
                                        MaterialTheme.typography.bodySmall.copy(fontFamily = StudioMonoFont)
                                    } else {
                                        MaterialTheme.typography.bodySmall
                                    },
                                    fontWeight = FontWeight.SemiBold,
                                    color = cs.onSurface,
                                    modifier = Modifier.weight(1f),
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }

                // 2. Media Streams Structured Cards
                if (filteredTracks.isNotEmpty()) {
                    InspectorSectionHeader("Media Streams", "${filteredTracks.size}")
                    Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                        filteredTracks.forEachIndexed { idx, tr ->
                            val shape = segmentedItemShape(idx, filteredTracks.size, outer = 22.dp, inner = 5.dp)
                            val sharePct = if (state.fileSizeBytes > 0L && (tr.sizeBytes ?: 0L) > 0L) {
                                val pct = ((tr.sizeBytes!! * 100.0) / state.fileSizeBytes).coerceIn(0.0, 100.0)
                                if (pct < 1.0) "<1%" else String.format(Locale.US, "%.1f%%", pct)
                            } else null

                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .background(cs.surfaceContainer)
                                    .border(1.dp, cardHairlineColor(), shape)
                                    .padding(13.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    StreamTypeBadge(type = tr.type, size = 34.dp)
                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                                        ) {
                                            Text(
                                                text = tr.name.ifBlank { tr.codec },
                                                style = MaterialTheme.typography.titleMedium,
                                                color = cs.onSurface,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                                modifier = Modifier.weight(1f, fill = false)
                                            )
                                            MicroChip(label = "#${tr.sourceTrackId}", monospace = true)
                                        }
                                        Text(
                                            text = "${tr.codec}${if (tr.codecId.isNotBlank()) " · ${tr.codecId}" else ""}",
                                            style = MaterialTheme.typography.bodySmall,
                                            fontFamily = StudioMonoFont,
                                            color = cs.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }

                                // Track Flags & Language Chips
                                FlowRow(
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                    verticalArrangement = Arrangement.spacedBy(5.dp)
                                ) {
                                    MicroChip(label = tr.type.uppercase(), emphasized = true)
                                    MicroChip(label = tr.language.uppercase(), monospace = true)
                                    if (tr.defaultTrack) MicroChip(label = "DEFAULT", emphasized = true)
                                    if (tr.forcedTrack) MicroChip(label = "FORCED", emphasized = true)
                                    if (tr.hearingImpairedFlag) MicroChip(label = "SDH / HI")
                                    if (tr.commentaryFlag) MicroChip(label = "COMMENTARY")
                                    if (!tr.trackEnabledFlag) MicroChip(label = "DISABLED")
                                }

                                // Structured Technical Fields Grid
                                val techFields = buildList {
                                    tr.pixelDimensions?.takeIf { it.isNotBlank() }?.let { add("Resolution" to it) }
                                    tr.displayDimensions?.takeIf { it.isNotBlank() && it != tr.pixelDimensions }?.let { add("Display" to it) }
                                    tr.audioChannels?.let { add("Channels" to "${it}ch") }
                                    tr.audioSamplingFrequency?.let { hz ->
                                        val khz = String.format(Locale.US, "%.1f kHz", hz / 1000.0)
                                        add("Sample Rate" to khz)
                                    }
                                    tr.sizeBytes?.let { sz ->
                                        val share = sharePct?.let { " ($it)" } ?: ""
                                        add("Stream Size" to "${formatBytes(sz)}$share")
                                    }
                                    if (tr.delayMs != 0) add("Delay" to "${tr.delayMs} ms")
                                    if (tr.stretchFactor.isNotBlank()) add("Stretch" to tr.stretchFactor)
                                    if (tr.compression != "default") add("Compression" to tr.compression)
                                }
                                if (techFields.isNotEmpty()) {
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(cs.surfaceContainerLow)
                                            .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
                                            .padding(horizontal = 10.dp, vertical = 8.dp),
                                        verticalArrangement = Arrangement.spacedBy(5.dp)
                                    ) {
                                        techFields.forEach { (k, v) ->
                                            Row(
                                                modifier = Modifier.fillMaxWidth(),
                                                horizontalArrangement = Arrangement.SpaceBetween,
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Text(
                                                    text = k,
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = cs.onSurfaceVariant
                                                )
                                                Text(
                                                    text = v,
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontFamily = StudioMonoFont,
                                                    fontWeight = FontWeight.SemiBold,
                                                    color = cs.onSurface
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // 3. Embedded Attachments Structured Stack
                if (filteredAttachments.isNotEmpty()) {
                    InspectorSectionHeader("Embedded Attachments", "${filteredAttachments.size}")
                    Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                        filteredAttachments.forEachIndexed { idx, att ->
                            val shape = segmentedItemShape(idx, filteredAttachments.size, outer = 20.dp, inner = 5.dp)
                            val isCover = att.fileName.startsWith("cover.", ignoreCase = true)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .background(cs.surfaceContainer)
                                    .border(1.dp, cardHairlineColor(), shape)
                                    .padding(horizontal = 12.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                StreamTypeBadge(type = "attachment", size = 32.dp)
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Text(
                                            text = att.fileName,
                                            style = MaterialTheme.typography.labelLarge,
                                            color = cs.onSurface,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                            modifier = Modifier.weight(1f, fill = false)
                                        )
                                        if (isCover) MicroChip(label = "COVER", emphasized = true)
                                    }
                                    Text(
                                        text = listOfNotNull(
                                            att.contentType.takeIf { it.isNotBlank() },
                                            formatBytes(att.sizeBytes),
                                            att.description.takeIf { it.isNotBlank() }
                                        ).joinToString(" · "),
                                        style = MaterialTheme.typography.bodySmall,
                                        fontFamily = StudioMonoFont,
                                        color = cs.onSurfaceVariant,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }
                    }
                }

                // 4. Chapters Structured Stack
                if (filteredChapters.isNotEmpty()) {
                    InspectorSectionHeader("Chapters", "${filteredChapters.size}")
                    Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                        filteredChapters.forEachIndexed { idx, ch ->
                            val shape = segmentedItemShape(idx, filteredChapters.size, outer = 20.dp, inner = 5.dp)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .background(cs.surfaceContainer)
                                    .border(1.dp, cardHairlineColor(), shape)
                                    .padding(horizontal = 12.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                MicroChip(
                                    label = String.format(Locale.US, "%02d", idx + 1),
                                    emphasized = true,
                                    monospace = true
                                )
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(
                                        text = ch.title,
                                        style = MaterialTheme.typography.labelLarge,
                                        color = cs.onSurface,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = "${ch.startTime} → ${ch.endTime}",
                                        style = MaterialTheme.typography.bodySmall,
                                        fontFamily = StudioMonoFont,
                                        color = cs.onSurfaceVariant
                                    )
                                }
                                MicroChip(label = ch.language.uppercase(), monospace = true)
                            }
                        }
                    }
                }
            }
        } else {
            // Raw EBML Element Tree Code Surface
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CardShape20)
                    .background(cs.surfaceContainerLow)
                    .border(1.dp, cardHairlineColor(), CardShape20)
                    .horizontalScroll(rememberScrollState())
                    .padding(14.dp)
            ) {
                Text(
                    text = filteredEbmlPair.first,
                    fontFamily = StudioMonoFont,
                    fontSize = 11.sp,
                    lineHeight = 16.sp,
                    color = cs.onSurface
                )
            }
        }
    }
}

@Composable
private fun InspectorSectionHeader(title: String, countBadge: String) {
    val cs = MaterialTheme.colorScheme
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 2.dp, start = 2.dp, end = 2.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.titleMedium,
            color = cs.onSurface
        )
        MicroChip(label = countBadge, emphasized = true, monospace = true)
    }
}

@Composable
private fun SpecTile(label: String, value: String, modifier: Modifier = Modifier) {
    val cs = MaterialTheme.colorScheme
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(cs.surfaceContainerLow)
            .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
            .padding(horizontal = 10.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = cs.onSurfaceVariant,
            maxLines = 1
        )
        Text(
            text = value,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = cs.onSurface,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}
