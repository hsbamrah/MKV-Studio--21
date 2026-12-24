package com.mkvstudio.android.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.mkvstudio.android.core.engine.MkvCommandBuilder
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.theme.StudioMonoFont
import com.mkvstudio.android.viewmodel.MkvStudioUiState

@Composable
fun ExtractorScreen(
    state: MkvStudioUiState,
    listState: LazyListState,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit,
    onMeasureTrackSize: (Int) -> Unit,
    onExtract: (
        trackIds: Set<Int>,
        attachmentIds: Set<Int>,
        extractChapters: Boolean,
        chaptersSimpleOgm: Boolean,
        extractTags: Boolean,
        extractCuesheet: Boolean,
        extractTimestampsV2: Boolean
    ) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    if (state.activeFilePath == null) {
        EmptyToolPlaceholder(
            icon = StudioIcons.Download,
            title = "Stream & Asset Extractor",
            subtitle = "Open an MKV or WebM container to demux raw video, audio, subtitle streams, fonts, and chapters.",
            onOpenFile = onOpenFile
        )
        return
    }

    val internalTracks = remember(state.tracks) { state.tracks.filterNot { it.isExternal } }
    val internalAttachments = remember(state.attachments) { state.attachments.filterNot { it.isExternal } }

    var typeFilter by remember { mutableStateOf<String?>(null) }
    var selectedTrackIds by remember(state.activeFilePath) { mutableStateOf(emptySet<Int>()) }
    var selectedAttIds by remember(state.activeFilePath) { mutableStateOf(emptySet<Int>()) }
    var extractChapters by remember(state.activeFilePath) { mutableStateOf(false) }
    var chaptersOgm by remember(state.activeFilePath) { mutableStateOf(false) }
    var extractTags by remember(state.activeFilePath) { mutableStateOf(false) }
    var extractCuesheet by remember(state.activeFilePath) { mutableStateOf(false) }
    var extractTimestamps by remember(state.activeFilePath) { mutableStateOf(false) }

    val visibleTracks = remember(internalTracks, typeFilter) {
        if (typeFilter == null) internalTracks else internalTracks.filter { it.type == typeFilter }
    }

    val totalSelected = selectedTrackIds.size +
        selectedAttIds.size +
        (if (extractChapters) 1 else 0) +
        (if (extractTags) 1 else 0) +
        (if (extractCuesheet) 1 else 0) +
        (if (extractTimestamps) 1 else 0)

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(
                start = 14.dp,
                end = 14.dp,
                top = 8.dp,
                bottom = bottomNavInset + 92.dp
            ),
            verticalArrangement = Arrangement.spacedBy(0.dp)
        ) {
            if (!state.isMatroskaContainer) {
                item(key = "non_mkv_notice") {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 10.dp)
                            .clip(CardShape18)
                            .background(cs.errorContainer)
                            .padding(12.dp)
                    ) {
                        Text(
                            text = "mkvextract requires a Matroska (.mkv/.mka/.webm) file. Remux this ${state.containerType} file in the Mux tab first.",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onErrorContainer
                        )
                    }
                }
            }

            // Connected Morphing ButtonGroup Filters + Select All / Clear
            item(key = "extract_filters") {
                val filterOptions = listOf(null, "video", "audio", "subtitles")
                val filterIdx = filterOptions.indexOf(typeFilter).coerceAtLeast(0)
                Column(
                    modifier = Modifier.padding(bottom = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    ExpressiveConnectedButtonGroup(
                        items = listOf("All (${internalTracks.size})", "Video", "Audio", "Subs"),
                        selectedIndex = filterIdx,
                        onSelect = { idx ->
                            val picked = filterOptions[idx]
                            typeFilter = if (idx > 0 && typeFilter == picked) null else picked
                        }
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Elementary Tracks",
                            style = MaterialTheme.typography.titleMedium,
                            color = cs.onSurface
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Text(
                                text = "Select All",
                                style = MaterialTheme.typography.labelMedium,
                                color = cs.primary,
                                modifier = Modifier.clickable {
                                    selectedTrackIds = selectedTrackIds + visibleTracks.map { it.id }
                                }
                            )
                            Text(
                                text = "Clear",
                                style = MaterialTheme.typography.labelMedium,
                                color = cs.onSurfaceVariant,
                                modifier = Modifier.clickable {
                                    selectedTrackIds = selectedTrackIds - visibleTracks.map { it.id }.toSet()
                                }
                            )
                        }
                    }
                }
            }

            itemsIndexed(
                items = visibleTracks,
                key = { _, it -> "ext_track_${it.id}" },
                contentType = { _, _ -> "ext_track_card" }
            ) { idx, track ->
                val checked = track.id in selectedTrackIds
                val ext = remember(track.codecId, track.codec) {
                    ".${MkvCommandBuilder.codecToExtension(track.codecId, track.codec)}"
                }
                val shape = segmentedItemShape(idx, visibleTracks.size, outer = 22.dp, inner = 5.dp)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = if (idx == 0) 0.dp else 2.5.dp)
                        .clip(shape)
                        .background(if (checked) cs.primaryContainer.copy(alpha = 0.42f) else cs.surfaceContainer)
                        .border(
                            1.dp,
                            if (checked) cs.primary.copy(alpha = 0.45f) else cardHairlineColor(),
                            shape
                        )
                        .clickable {
                            selectedTrackIds = if (checked) selectedTrackIds - track.id else selectedTrackIds + track.id
                        }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    ExpressiveCheckBox(
                        checked = checked,
                        onCheckedChange = { c ->
                            selectedTrackIds = if (c) selectedTrackIds + track.id else selectedTrackIds - track.id
                        }
                    )
                    StreamTypeBadge(type = track.type, size = 32.dp)
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(
                            text = track.name.ifBlank { "${track.codec} #${track.sourceTrackId}" },
                            style = MaterialTheme.typography.titleMedium,
                            color = cs.onSurface,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            MicroChip(label = track.language.uppercase(), monospace = true)
                            TrackSizeButton(
                                sizeBytes = track.sizeBytes,
                                containerSizeBytes = state.fileSizeBytes,
                                isEstimated = track.isSizeEstimated,
                                isCalculating = track.isCalculatingSize,
                                onMeasureSize = { onMeasureTrackSize(track.id) }
                            )
                        }
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(9.dp))
                            .background(if (checked) cs.primary else cs.surfaceContainerHigh)
                            .padding(horizontal = 8.dp, vertical = 5.dp)
                    ) {
                        Text(
                            text = ext,
                            style = MaterialTheme.typography.labelMedium,
                            fontFamily = StudioMonoFont,
                            fontWeight = FontWeight.Bold,
                            color = if (checked) cs.onPrimary else cs.primary
                        )
                    }
                }
            }

            if (internalAttachments.isNotEmpty()) {
                item(key = "ext_att_header") {
                    Text(
                        text = "Embedded Attachments (${internalAttachments.size})",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface,
                        modifier = Modifier.padding(top = 12.dp, bottom = 6.dp)
                    )
                }
                itemsIndexed(
                    items = internalAttachments,
                    key = { _, it -> "ext_att_${it.id}" },
                    contentType = { _, _ -> "ext_att_card" }
                ) { idx, att ->
                    val checked = att.id in selectedAttIds
                    val shape = segmentedItemShape(idx, internalAttachments.size, outer = 20.dp, inner = 5.dp)
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = if (idx == 0) 0.dp else 2.5.dp)
                            .clip(shape)
                            .background(if (checked) cs.primaryContainer.copy(alpha = 0.42f) else cs.surfaceContainer)
                            .border(1.dp, cardHairlineColor(), shape)
                            .clickable {
                                selectedAttIds = if (checked) selectedAttIds - att.id else selectedAttIds + att.id
                            }
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        ExpressiveCheckBox(
                            checked = checked,
                            onCheckedChange = { c ->
                                selectedAttIds = if (c) selectedAttIds + att.id else selectedAttIds - att.id
                            }
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = att.fileName,
                                style = MaterialTheme.typography.labelLarge,
                                color = cs.onSurface,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = "${att.contentType} · ${formatBytes(att.sizeBytes)}",
                                style = MaterialTheme.typography.bodySmall,
                                color = cs.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            // Metadata & Timing Exports
            item(key = "ext_meta") {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 12.dp)
                        .clip(CardShape20)
                        .background(cs.surfaceContainer)
                        .border(1.dp, cardHairlineColor(), CardShape20)
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = "Container Metadata & Timing",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface
                    )
                    ExtractMetaRow(
                        label = "Chapters (${state.sourceChapterCount})",
                        ext = if (chaptersOgm) ".txt" else ".xml",
                        checked = extractChapters,
                        onCheckedChange = { extractChapters = it }
                    )
                    if (extractChapters) {
                        ExpressiveConnectedButtonGroup(
                            items = listOf("Matroska XML", "Simple OGM (.txt)"),
                            selectedIndex = if (chaptersOgm) 1 else 0,
                            onSelect = { chaptersOgm = it == 1 }
                        )
                    }
                    ExtractMetaRow(
                        label = "Global Tags (${state.globalTagsCount})",
                        ext = ".xml",
                        checked = extractTags,
                        onCheckedChange = { extractTags = it }
                    )
                    ExtractMetaRow(
                        label = "Cuesheet",
                        ext = ".cue",
                        checked = extractCuesheet,
                        onCheckedChange = { extractCuesheet = it }
                    )
                    ExtractMetaRow(
                        label = "Timestamps v2 (selected or all)",
                        ext = ".txt",
                        checked = extractTimestamps,
                        onCheckedChange = { extractTimestamps = it }
                    )
                }
            }
        }

        val isAtBottom = rememberIsAtEndOfList(listState)
        StickyActionBar(
            summaryTitle = "$totalSelected asset${if (totalSelected == 1) "" else "s"} selected",
            summarySubtitle = if (state.isMatroskaContainer) "Demux with mkvextract" else "Requires Matroska container",
            buttonLabel = "Extract Selected",
            buttonIcon = StudioIcons.Download,
            enabled = state.isMatroskaContainer && totalSelected > 0,
            bottomClearance = bottomNavInset,
            expanded = isAtBottom,
            modifier = Modifier.align(Alignment.BottomCenter),
            onClick = {
                onExtract(
                    selectedTrackIds,
                    selectedAttIds,
                    extractChapters,
                    chaptersOgm,
                    extractTags,
                    extractCuesheet,
                    extractTimestamps
                )
            }
        )
    }
}

@Composable
private fun ExtractMetaRow(
    label: String,
    ext: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(cs.surfaceContainerLow)
            .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
            .clickable { onCheckedChange(!checked) }
            .padding(horizontal = 10.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        ExpressiveCheckBox(checked = checked, onCheckedChange = onCheckedChange)
        Text(
            text = label,
            style = MaterialTheme.typography.bodyMedium,
            color = cs.onSurface,
            modifier = Modifier.weight(1f)
        )
        MicroChip(label = ext, emphasized = checked, monospace = true)
    }
}

@Composable
fun EmptyToolPlaceholder(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    title: String,
    subtitle: String,
    onOpenFile: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heroAccentCard(shape = CardShape24)
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(cs.primaryContainer.copy(alpha = 0.65f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, null, tint = cs.onPrimaryContainer, modifier = Modifier.size(22.dp))
            }
            Text(title, style = MaterialTheme.typography.titleLarge, color = cs.onSurface)
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = cs.onSurfaceVariant,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
            Row(
                modifier = Modifier
                    .padding(top = 4.dp)
                    .clip(PillShape16)
                    .background(cs.primary)
                    .clickable(onClick = onOpenFile)
                    .padding(horizontal = 18.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Icon(StudioIcons.FolderOpen, null, tint = cs.onPrimary, modifier = Modifier.size(16.dp))
                Text("Open File", style = MaterialTheme.typography.labelLarge, color = cs.onPrimary)
            }
        }
    }
}
