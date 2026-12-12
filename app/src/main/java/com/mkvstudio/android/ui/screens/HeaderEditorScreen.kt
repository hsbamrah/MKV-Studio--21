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
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.mkvstudio.android.data.model.EditableTrack
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.viewmodel.MkvStudioUiState

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun HeaderEditorScreen(
    state: MkvStudioUiState,
    listState: LazyListState,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit,
    onTitleChange: (String) -> Unit,
    onDateChange: (String) -> Unit,
    onToggleOverwriteOriginal: (Boolean) -> Unit,
    onUpdateTrack: (Int, (EditableTrack) -> EditableTrack) -> Unit,
    onToggleDeleteAttachment: (Int) -> Unit,
    onToggleRemoveChapters: () -> Unit,
    onToggleRemoveTags: () -> Unit,
    onApplyInPlace: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    if (state.activeFilePath == null) {
        EmptyToolPlaceholder(
            icon = StudioIcons.Sliders,
            title = "In-Place Header Editor",
            subtitle = "Instant mkvpropedit patching for segment title, date, track languages, and flags without remuxing.",
            onOpenFile = onOpenFile
        )
        return
    }

    val internalTracks = remember(state.tracks) { state.tracks.filterNot { it.isExternal } }
    val internalAttachments = remember(state.attachments) { state.attachments.filterNot { it.isExternal } }

    val segmentDirty = state.segmentTitle != state.originalSegmentTitle || state.dateUtc != state.originalDateUtc
    val dirtyTrackIds = remember(internalTracks, state.originalTrackHeaders) {
        internalTracks.filter { tr ->
            val orig = state.originalTrackHeaders[tr.id] ?: return@filter false
            tr.name != orig.name ||
                tr.language != orig.language ||
                tr.defaultTrack != orig.defaultTrack ||
                tr.forcedTrack != orig.forcedTrack ||
                tr.commentaryFlag != orig.commentaryFlag ||
                tr.hearingImpairedFlag != orig.hearingImpairedFlag
        }.map { it.id }.toSet()
    }
    val cleanupCount = state.deleteAttachmentIds.size +
        (if (state.removeChaptersOnPropEdit) 1 else 0) +
        (if (state.removeTagsOnPropEdit) 1 else 0)
    val totalEdits = (if (segmentDirty) 1 else 0) + dirtyTrackIds.size + cleanupCount

    val canOverwrite = state.isMatroskaContainer &&
        (state.isDirectFilePath || !state.activeFileUri.isNullOrBlank())
    val effectiveOverwrite = state.overwriteOriginal && canOverwrite

    Column(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 4.dp, bottom = 14.dp),
            verticalArrangement = Arrangement.spacedBy(0.dp)
        ) {
            if (!state.isMatroskaContainer) {
                item(key = "hdr_non_mkv") {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 10.dp)
                            .clip(CardShape18)
                            .background(cs.errorContainer)
                            .padding(12.dp)
                    ) {
                        Text(
                            text = "mkvpropedit only edits Matroska / WebM containers. Remux this ${state.containerType} file to MKV first.",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onErrorContainer
                        )
                    }
                }
            }

            // Overwrite toggle card
            item(key = "hdr_overwrite") {
                OverwriteOriginalRow(
                    checked = state.overwriteOriginal,
                    enabled = canOverwrite,
                    subtitle = if (effectiveOverwrite) {
                        "Patches original MKV directly without creating a second copy."
                    } else {
                        "Writes edited headers into a new copy in output storage."
                    },
                    onCheckedChange = onToggleOverwriteOriginal,
                    modifier = Modifier.padding(bottom = 10.dp)
                )
            }

            // Segment Information with Dirty Accent Bar
            item(key = "hdr_segment") {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 10.dp)
                        .clip(CardShape20)
                        .background(cs.surfaceContainer)
                        .border(
                            1.dp,
                            if (segmentDirty) cs.primary.copy(alpha = 0.5f) else cardHairlineColor(),
                            CardShape20
                        )
                ) {
                    if (segmentDirty) {
                        Box(
                            modifier = Modifier
                                .width(3.5.dp)
                                .fillMaxHeight()
                                .background(cs.primary)
                        )
                    }
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Segment Information",
                                style = MaterialTheme.typography.titleMedium,
                                color = cs.onSurface
                            )
                            if (segmentDirty) {
                                MicroChip(label = "EDITED", emphasized = true)
                            }
                        }
                        StudioTextField(
                            value = state.segmentTitle,
                            onValueChange = onTitleChange,
                            label = "Segment Title",
                            placeholder = "Title stored in SegmentInfo"
                        )
                        StudioTextField(
                            value = state.dateUtc,
                            onValueChange = onDateChange,
                            label = "Date (ISO-8601 UTC)",
                            placeholder = "YYYY-MM-DDTHH:MM:SSZ",
                            monospace = true
                        )
                    }
                }
            }

            // Android 16 Segmented Stack of Track Header Cards
            itemsIndexed(items = internalTracks, key = { _, it -> "hdr_track_${it.id}" }) { idx, track ->
                val isDirty = track.id in dirtyTrackIds
                val shape = segmentedItemShape(idx, internalTracks.size, outer = 22.dp, inner = 5.dp)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = if (idx == 0) 0.dp else 2.5.dp)
                        .clip(shape)
                        .background(cs.surfaceContainer)
                        .border(
                            1.dp,
                            if (isDirty) cs.primary.copy(alpha = 0.5f) else cardHairlineColor(),
                            shape
                        )
                ) {
                    if (isDirty) {
                        Box(
                            modifier = Modifier
                                .width(3.5.dp)
                                .fillMaxHeight()
                                .background(cs.primary)
                        )
                    }
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .padding(13.dp),
                        verticalArrangement = Arrangement.spacedBy(9.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(9.dp)
                        ) {
                            StreamTypeBadge(type = track.type, size = 30.dp)
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Track @${track.trackNumber} · ${track.codec}",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = cs.onSurface,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            if (isDirty) {
                                MicroChip(label = "EDITED", emphasized = true)
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            StudioTextField(
                                value = track.name,
                                onValueChange = { v -> onUpdateTrack(track.id) { it.copy(name = v) } },
                                label = "Track Name",
                                placeholder = "Track title",
                                modifier = Modifier.weight(1.7f)
                            )
                            StudioTextField(
                                value = track.language,
                                onValueChange = { v -> onUpdateTrack(track.id) { it.copy(language = v) } },
                                label = "Lang",
                                placeholder = "eng",
                                monospace = true,
                                modifier = Modifier.weight(0.8f)
                            )
                        }

                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            TonalTogglePill(
                                label = "Default",
                                selected = track.defaultTrack,
                                onClick = { onUpdateTrack(track.id) { it.copy(defaultTrack = !it.defaultTrack) } }
                            )
                            TonalTogglePill(
                                label = "Forced",
                                selected = track.forcedTrack,
                                onClick = { onUpdateTrack(track.id) { it.copy(forcedTrack = !it.forcedTrack) } }
                            )
                            TonalTogglePill(
                                label = "SDH / HI",
                                selected = track.hearingImpairedFlag,
                                onClick = { onUpdateTrack(track.id) { it.copy(hearingImpairedFlag = !it.hearingImpairedFlag) } }
                            )
                            TonalTogglePill(
                                label = "Commentary",
                                selected = track.commentaryFlag,
                                onClick = { onUpdateTrack(track.id) { it.copy(commentaryFlag = !it.commentaryFlag) } }
                            )
                        }
                    }
                }
            }

            // Cleanup options (attachments / tags / chapters)
            item(key = "hdr_cleanup") {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 10.dp)
                        .clip(CardShape20)
                        .background(cs.surfaceContainer)
                        .border(1.dp, cardHairlineColor(), CardShape20)
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = "Strip Metadata & Attachments",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TonalTogglePill(
                            label = "Remove Tags",
                            selected = state.removeTagsOnPropEdit,
                            onClick = onToggleRemoveTags,
                            modifier = Modifier.weight(1f)
                        )
                        TonalTogglePill(
                            label = "Remove Chapters",
                            selected = state.removeChaptersOnPropEdit,
                            onClick = onToggleRemoveChapters,
                            modifier = Modifier.weight(1f)
                        )
                    }
                    if (internalAttachments.isNotEmpty()) {
                        Text(
                            text = "Mark attachments for deletion:",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant
                        )
                        Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                            internalAttachments.forEachIndexed { idx, att ->
                                val marked = att.id in state.deleteAttachmentIds
                                val shape = segmentedItemShape(idx, internalAttachments.size, outer = 16.dp, inner = 4.dp)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(shape)
                                        .background(if (marked) cs.errorContainer.copy(alpha = 0.5f) else cs.surfaceContainerLow)
                                        .border(1.dp, cardHairlineColor(), shape)
                                        .clickable { onToggleDeleteAttachment(att.id) }
                                        .padding(horizontal = 10.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    ExpressiveCheckBox(
                                        checked = marked,
                                        onCheckedChange = { onToggleDeleteAttachment(att.id) }
                                    )
                                    Text(
                                        text = att.fileName,
                                        style = MaterialTheme.typography.bodySmall,
                                        fontWeight = if (marked) FontWeight.Bold else FontWeight.Normal,
                                        color = if (marked) cs.onErrorContainer else cs.onSurface,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.weight(1f)
                                    )
                                    if (marked) MicroChip(label = "DELETE", tintBg = cs.error, tintFg = cs.onError)
                                }
                            }
                        }
                    }
                }
            }
        }

        StickyActionBar(
            summaryTitle = if (totalEdits > 0) "$totalEdits pending change${if (totalEdits == 1) "" else "s"}" else "No unsaved changes",
            summarySubtitle = if (effectiveOverwrite) "Instant in-place mkvpropedit" else "Writes to a new MKV copy",
            buttonLabel = if (effectiveOverwrite) "Overwrite Headers" else "Save Copy",
            buttonIcon = StudioIcons.Zap,
            enabled = state.isMatroskaContainer,
            bottomClearance = bottomNavInset,
            splitMenuItems = listOf(
                SplitMenuOption(
                    label = "Overwrite Original MKV",
                    subtitle = "Instant in-place header patch",
                    selected = effectiveOverwrite,
                    enabled = canOverwrite,
                    onClick = { onToggleOverwriteOriginal(true) }
                ),
                SplitMenuOption(
                    label = "Save as New MKV Copy",
                    subtitle = "Keep original file untouched",
                    selected = !effectiveOverwrite,
                    enabled = true,
                    onClick = { onToggleOverwriteOriginal(false) }
                )
            ),
            onClick = onApplyInPlace
        )
    }
}
