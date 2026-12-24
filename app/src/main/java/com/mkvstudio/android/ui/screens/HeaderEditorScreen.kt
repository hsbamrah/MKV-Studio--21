package com.mkvstudio.android.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.mkvstudio.android.data.model.EditableTrack
import com.mkvstudio.android.data.model.GlobalTagFields
import com.mkvstudio.android.data.model.PropEditAttachmentOpType
import com.mkvstudio.android.data.model.TrackStatsAction
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.theme.ExpressiveMotion
import com.mkvstudio.android.ui.theme.LocalStreamPalette
import com.mkvstudio.android.ui.theme.StudioMonoFont
import com.mkvstudio.android.viewmodel.MkvStudioUiState

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun HeaderEditorScreen(
    state: MkvStudioUiState,
    listState: LazyListState,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit,
    onEnableDirectStorage: () -> Unit,
    onTitleChange: (String) -> Unit,
    onDateChange: (String) -> Unit,
    onSegmentUidChange: (String) -> Unit,
    onPrevUidChange: (String) -> Unit,
    onNextUidChange: (String) -> Unit,
    onToggleOverwriteOriginal: (Boolean) -> Unit,
    onUpdateTrack: (Int, (EditableTrack) -> EditableTrack) -> Unit,
    onAddCoverInPlace: () -> Unit,
    onAddAttachmentInPlace: () -> Unit,
    onReplaceAttachmentInPlace: (Int) -> Unit,
    onRenameAttachmentInPlace: (Int, String, String) -> Unit,
    onRemovePendingAttachmentOp: (String) -> Unit,
    onToggleDeleteAttachment: (Int) -> Unit,
    onSetTrackStatsAction: (TrackStatsAction) -> Unit,
    onUpdateGlobalTags: ((GlobalTagFields) -> GlobalTagFields) -> Unit,
    onToggleRemoveChapters: () -> Unit,
    onToggleRemoveTags: () -> Unit,
    onCustomCliArgsChange: (String) -> Unit,
    liveCommandPreview: String = "",
    onApplyInPlace: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current
    val clipboard = LocalClipboardManager.current

    if (state.activeFilePath == null) {
        EmptyToolPlaceholder(
            icon = StudioIcons.Sliders,
            title = "In-Place Header Editor",
            subtitle = "Zero-copy mkvpropedit patching for headers, attachments, track stats, XML tags, segment UIDs, HDR10, and Matroska v4 flags.",
            onOpenFile = onOpenFile
        )
        return
    }

    var uidsExpanded by remember { mutableStateOf(false) }
    var globalTagsExpanded by remember { mutableStateOf(false) }
    var attachmentsExpanded by remember { mutableStateOf(true) }
    var expandedVideoIds by remember(state.activeFilePath) { mutableStateOf(emptySet<Int>()) }
    var renamingAttId by remember(state.activeFilePath) { mutableStateOf<Int?>(null) }
    var renameNameDraft by remember(state.activeFilePath) { mutableStateOf("") }
    var renameDescDraft by remember(state.activeFilePath) { mutableStateOf("") }
    var copiedPropCli by remember { mutableStateOf(false) }

    LaunchedEffect(copiedPropCli) {
        if (copiedPropCli) {
            kotlinx.coroutines.delay(1500)
            copiedPropCli = false
        }
    }

    val internalTracks = remember(state.tracks) { state.tracks.filterNot { it.isExternal } }
    val internalAttachments = remember(state.attachments) { state.attachments.filterNot { it.isExternal } }

    val segmentDirty = state.segmentTitle != state.originalSegmentTitle ||
        state.dateUtc != state.originalDateUtc ||
        state.segmentUid != state.originalSegmentUid ||
        state.prevSegmentUid != state.originalPrevSegmentUid ||
        state.nextSegmentUid != state.originalNextSegmentUid

    val dirtyTrackIds = remember(internalTracks, state.originalTrackHeaders) {
        internalTracks.filter { tr ->
            val orig = state.originalTrackHeaders[tr.id] ?: return@filter false
            tr.name != orig.name ||
                tr.language != orig.language ||
                tr.languageIetf != orig.languageIetf ||
                tr.defaultTrack != orig.defaultTrack ||
                tr.forcedTrack != orig.forcedTrack ||
                tr.trackEnabledFlag != orig.trackEnabledFlag ||
                tr.commentaryFlag != orig.commentaryFlag ||
                tr.hearingImpairedFlag != orig.hearingImpairedFlag ||
                tr.originalFlag != orig.originalFlag ||
                tr.visualImpairedFlag != orig.visualImpairedFlag ||
                tr.textDescriptionsFlag != orig.textDescriptionsFlag ||
                tr.displayDimensions != orig.displayDimensions ||
                tr.stereoMode != orig.stereoMode ||
                tr.cropLeft != orig.cropLeft ||
                tr.cropTop != orig.cropTop ||
                tr.cropRight != orig.cropRight ||
                tr.cropBottom != orig.cropBottom ||
                tr.colourMatrix != orig.colourMatrix ||
                tr.colourRange != orig.colourRange ||
                tr.colourTransfer != orig.colourTransfer ||
                tr.colourPrimaries != orig.colourPrimaries ||
                tr.maxCll != orig.maxCll ||
                tr.maxFall != orig.maxFall ||
                tr.maxLuminance != orig.maxLuminance ||
                tr.minLuminance != orig.minLuminance
        }.map { it.id }.toSet()
    }

    val globalTagsDirty = state.globalTagFields != state.originalGlobalTagFields
    val cleanupCount = state.deleteAttachmentIds.size +
        state.propEditAttachmentOps.size +
        (if (state.trackStatsAction != TrackStatsAction.NONE) 1 else 0) +
        (if (globalTagsDirty) 1 else 0) +
        (if (state.removeChaptersOnPropEdit) 1 else 0) +
        (if (state.removeTagsOnPropEdit) 1 else 0) +
        (if (state.chaptersModified && !state.removeChaptersOnPropEdit) 1 else 0) +
        (if (state.customPropEditCliArgs.isNotBlank()) 1 else 0)
    val totalEdits = (if (segmentDirty) 1 else 0) + dirtyTrackIds.size + cleanupCount

    val canOverwrite = state.isMatroskaContainer &&
        (state.isDirectFilePath || !state.activeFileUri.isNullOrBlank())
    val effectiveOverwrite = state.overwriteOriginal && canOverwrite

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(
                start = 14.dp,
                end = 14.dp,
                top = 4.dp,
                bottom = bottomNavInset + 92.dp
            ),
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

            // Zero-Copy Direct In-Place Status Banner (#33)
            if (state.isMatroskaContainer) {
                item(key = "hdr_zero_copy") {
                    val isZeroCopy = state.isDirectFilePath
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 10.dp)
                        .clip(CardShape18)
                        .background(if (isZeroCopy) sp.successBg else cs.surfaceContainerHigh)
                        .border(
                            1.dp,
                            if (isZeroCopy) sp.successFg.copy(alpha = 0.35f) else cardHairlineColor(),
                            CardShape18
                        )
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Icon(
                        imageVector = if (isZeroCopy) StudioIcons.Zap else StudioIcons.Info,
                        contentDescription = null,
                        tint = if (isZeroCopy) sp.successFg else cs.primary,
                        modifier = Modifier.size(16.dp)
                    )
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = if (isZeroCopy) "Zero-Copy In-Place Active" else "SAF Stream Mode",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold,
                            color = if (isZeroCopy) sp.successFg else cs.onSurface
                        )
                        Text(
                            text = if (isZeroCopy) {
                                "Patches EBML header bytes directly on disk in milliseconds — zero full-file rewrite."
                            } else {
                                "Enable Direct Storage Access to patch large MKVs in-place without copying the entire file."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = if (isZeroCopy) sp.successFg.copy(alpha = 0.9f) else cs.onSurfaceVariant
                        )
                    }
                    if (!isZeroCopy) {
                        Row(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(cs.primary)
                                .clickable(onClick = onEnableDirectStorage)
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Enable",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = cs.onPrimary
                            )
                        }
                    }
                }
            }
            }

            // Overwrite toggle card
            item(key = "hdr_overwrite") {
                OverwriteOriginalRow(
                    checked = state.overwriteOriginal,
                    enabled = canOverwrite,
                    subtitle = if (effectiveOverwrite && state.isDirectFilePath) {
                        "Direct in-place EBML patch — no full-file copy."
                    } else if (effectiveOverwrite) {
                        "Updates source URI after staging edit."
                    } else {
                        "Writes edited headers into a separate MKV copy."
                    },
                    onCheckedChange = onToggleOverwriteOriginal,
                    modifier = Modifier.padding(bottom = 10.dp)
                )
            }

            // 1. Segment Information + Linking UIDs (#19)
            item(key = "hdr_segment") {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(IntrinsicSize.Min)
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
                                text = "Segment Info & Linking UIDs",
                                style = MaterialTheme.typography.titleMedium,
                                color = cs.onSurface
                            )
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                if (segmentDirty) MicroChip(label = "EDITED", emphasized = true)
                                Row(
                                    modifier = Modifier
                                        .clip(CircleShape)
                                        .background(if (uidsExpanded) cs.secondaryContainer else cs.surfaceContainerHigh)
                                        .clickable { uidsExpanded = !uidsExpanded }
                                        .padding(horizontal = 9.dp, vertical = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Icon(
                                        StudioIcons.Link,
                                        null,
                                        tint = if (uidsExpanded) cs.onSecondaryContainer else cs.onSurfaceVariant,
                                        modifier = Modifier.size(12.dp)
                                    )
                                    Text(
                                        text = "UIDs",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (uidsExpanded) cs.onSecondaryContainer else cs.onSurfaceVariant
                                    )
                                }
                            }
                        }
                        StudioTextField(
                            value = state.segmentTitle,
                            onValueChange = onTitleChange,
                            label = "Segment Title",
                            placeholder = "Title stored in SegmentInfo"
                        )
                        Column(modifier = Modifier.fillMaxWidth()) {
                            StudioTextField(
                                value = state.dateUtc,
                                onValueChange = onDateChange,
                                label = "Date (ISO-8601 UTC)",
                                placeholder = "YYYY-MM-DDTHH:MM:SSZ",
                                monospace = true
                            )
                            AnimatedVisibility(
                                visible = uidsExpanded,
                                enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(ExpressiveMotion.defaultEffects()),
                                exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(ExpressiveMotion.fastEffects())
                            ) {
                                Column(
                                    modifier = Modifier.padding(top = 10.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    StudioTextField(
                                        value = state.segmentUid,
                                        onValueChange = onSegmentUidChange,
                                        label = "Segment UID (32 hex chars)",
                                        placeholder = "e.g. 0x01 0x02 ... or 32 hex",
                                        monospace = true
                                    )
                                    StudioTextField(
                                        value = state.prevSegmentUid,
                                        onValueChange = onPrevUidChange,
                                        label = "Previous Segment UID (Linked Part)",
                                        placeholder = "32-char hex UID of previous file",
                                        monospace = true
                                    )
                                    StudioTextField(
                                        value = state.nextSegmentUid,
                                        onValueChange = onNextUidChange,
                                        label = "Next Segment UID (Linked Part)",
                                        placeholder = "32-char hex UID of next file",
                                        monospace = true
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // 2. Instant In-Place Cover Art & Attachments (#15)
            item(key = "hdr_attachments") {
                val pendingAttChanges = state.propEditAttachmentOps.size + state.deleteAttachmentIds.size
                StudioAccordionCard(
                    title = "In-Place Cover & Attachments",
                    badge = if (pendingAttChanges > 0) "$pendingAttChanges queued" else "${internalAttachments.size} embedded",
                    icon = StudioIcons.Paperclip,
                    expanded = attachmentsExpanded,
                    onToggle = { attachmentsExpanded = !attachmentsExpanded },
                    badgeHighlighted = pendingAttChanges > 0,
                    modifier = Modifier.padding(bottom = 10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        CoverThumbnail(
                            path = state.coverPreviewPath,
                            width = 44.dp,
                            height = 60.dp
                        )
                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = "Add, replace, rename, or delete cover art & fonts directly in-place without remuxing.",
                                style = MaterialTheme.typography.bodySmall,
                                color = cs.onSurfaceVariant
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    modifier = Modifier
                                        .clip(PillShape12)
                                        .background(cs.primaryContainer)
                                        .clickable(onClick = onAddCoverInPlace)
                                        .padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                                ) {
                                    Icon(StudioIcons.Image, null, tint = cs.onPrimaryContainer, modifier = Modifier.size(13.dp))
                                    Text("+ Cover", style = MaterialTheme.typography.labelMedium, color = cs.onPrimaryContainer)
                                }
                                Row(
                                    modifier = Modifier
                                        .clip(PillShape12)
                                        .background(cs.secondaryContainer)
                                        .clickable(onClick = onAddAttachmentInPlace)
                                        .padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                                ) {
                                    Icon(StudioIcons.Type, null, tint = cs.onSecondaryContainer, modifier = Modifier.size(13.dp))
                                    Text("Font / File", style = MaterialTheme.typography.labelMedium, color = cs.onSecondaryContainer)
                                }
                            }
                        }
                    }

                    if (state.propEditAttachmentOps.isNotEmpty()) {
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(
                                text = "Queued In-Place Operations",
                                style = MaterialTheme.typography.labelSmall,
                                color = cs.primary
                            )
                            state.propEditAttachmentOps.forEach { op ->
                                val tag = when (op.type) {
                                    PropEditAttachmentOpType.ADD -> "ADD"
                                    PropEditAttachmentOpType.REPLACE -> "REPLACE #${op.targetAttachmentId}"
                                    PropEditAttachmentOpType.UPDATE -> "RENAME #${op.targetAttachmentId}"
                                }
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(cs.primaryContainer.copy(alpha = 0.4f))
                                        .border(1.dp, cs.primary.copy(alpha = 0.3f), RoundedCornerShape(12.dp))
                                        .padding(horizontal = 10.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    MicroChip(label = tag, emphasized = true, monospace = true)
                                    Text(
                                        text = op.fileName,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = cs.onSurface,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.weight(1f)
                                    )
                                    Box(
                                        modifier = Modifier
                                            .size(22.dp)
                                            .clip(CircleShape)
                                            .background(cs.surfaceContainerHigh)
                                            .clickable { onRemovePendingAttachmentOp(op.opId) },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(StudioIcons.Close, "Undo", tint = cs.onSurfaceVariant, modifier = Modifier.size(12.dp))
                                    }
                                }
                            }
                        }
                    }

                    if (internalAttachments.isNotEmpty()) {
                        Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                            internalAttachments.forEachIndexed { idx, att ->
                                val marked = att.id in state.deleteAttachmentIds
                                val isRenaming = renamingAttId == att.id
                                val shape = segmentedItemShape(idx, internalAttachments.size, outer = 16.dp, inner = 4.dp)
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(shape)
                                        .background(if (marked) cs.errorContainer.copy(alpha = 0.5f) else cs.surfaceContainerLow)
                                        .border(1.dp, cardHairlineColor(), shape)
                                        .padding(horizontal = 10.dp, vertical = 8.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                text = "#${att.id} · ${att.fileName}",
                                                style = MaterialTheme.typography.labelLarge,
                                                color = if (marked) cs.onErrorContainer else cs.onSurface,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = "${att.contentType} · ${formatBytes(att.sizeBytes)}",
                                                style = MaterialTheme.typography.bodySmall,
                                                color = cs.onSurfaceVariant,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                        if (!marked) {
                                            Text(
                                                text = "Replace",
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.Bold,
                                                color = cs.primary,
                                                modifier = Modifier
                                                    .clip(CircleShape)
                                                    .background(cs.primaryContainer.copy(alpha = 0.6f))
                                                    .clickable { onReplaceAttachmentInPlace(att.id) }
                                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                                            )
                                            Text(
                                                text = "Rename",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = cs.onSurfaceVariant,
                                                modifier = Modifier
                                                    .clip(CircleShape)
                                                    .background(cs.surfaceContainerHigh)
                                                    .clickable {
                                                        if (isRenaming) {
                                                            renamingAttId = null
                                                        } else {
                                                            renamingAttId = att.id
                                                            renameNameDraft = att.fileName
                                                            renameDescDraft = att.description
                                                        }
                                                    }
                                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                                            )
                                        }
                                        Box(
                                            modifier = Modifier
                                                .size(26.dp)
                                                .clip(CircleShape)
                                                .background(if (marked) cs.error else cs.surfaceContainerHigh)
                                                .clickable { onToggleDeleteAttachment(att.id) },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(
                                                imageVector = if (marked) StudioIcons.Close else StudioIcons.Trash,
                                                contentDescription = if (marked) "Keep attachment" else "Delete attachment",
                                                tint = if (marked) cs.onError else cs.error,
                                                modifier = Modifier.size(13.dp)
                                            )
                                        }
                                    }
                                    AnimatedVisibility(
                                        visible = isRenaming && !marked,
                                        enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(ExpressiveMotion.defaultEffects()),
                                        exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(ExpressiveMotion.fastEffects())
                                    ) {
                                        Column(
                                            modifier = Modifier.padding(top = 6.dp),
                                            verticalArrangement = Arrangement.spacedBy(6.dp)
                                        ) {
                                            StudioTextField(
                                                value = renameNameDraft,
                                                onValueChange = { renameNameDraft = it },
                                                label = "New Attachment Name",
                                                placeholder = att.fileName
                                            )
                                            StudioTextField(
                                                value = renameDescDraft,
                                                onValueChange = { renameDescDraft = it },
                                                label = "Description (optional)",
                                                placeholder = "Cover Art / Font"
                                            )
                                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                                Text(
                                                    text = "Queue Rename",
                                                    style = MaterialTheme.typography.labelMedium,
                                                    fontWeight = FontWeight.Bold,
                                                    color = cs.onPrimary,
                                                    modifier = Modifier
                                                        .clip(CircleShape)
                                                        .background(cs.primary)
                                                        .clickable {
                                                            if (renameNameDraft.isNotBlank()) {
                                                                onRenameAttachmentInPlace(att.id, renameNameDraft.trim(), renameDescDraft.trim())
                                                            }
                                                            renamingAttId = null
                                                        }
                                                        .padding(horizontal = 12.dp, vertical = 6.dp)
                                                )
                                                Text(
                                                    text = "Cancel",
                                                    style = MaterialTheme.typography.labelMedium,
                                                    color = cs.onSurfaceVariant,
                                                    modifier = Modifier
                                                        .clip(CircleShape)
                                                        .clickable { renamingAttId = null }
                                                        .padding(horizontal = 10.dp, vertical = 6.dp)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 3. Track Statistics Tags (#16), Global XML Tags (#18) & Quick Strip
            item(key = "hdr_stats_tags") {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 10.dp)
                        .clip(CardShape20)
                        .background(cs.surfaceContainer)
                        .border(1.dp, cardHairlineColor(), CardShape20)
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = "Track Statistics & XML Tags",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface
                    )
                    Text(
                        text = "Recalculate accurate bitrate, frame count, and stream sizes in-place for Plex, Jellyfin, and Kodi.",
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.onSurfaceVariant
                    )
                    ExpressiveConnectedButtonGroup(
                        items = TrackStatsAction.entries.map { it.label },
                        selectedIndex = TrackStatsAction.entries.indexOf(state.trackStatsAction).coerceAtLeast(0),
                        onSelect = { idx -> onSetTrackStatsAction(TrackStatsAction.entries[idx]) }
                    )

                    Column(modifier = Modifier.fillMaxWidth()) {
                        val globalTagChevronRot by animateFloatAsState(
                            targetValue = if (globalTagsExpanded) 180f else 0f,
                            animationSpec = ExpressiveMotion.fastSpatial(),
                            label = "GlobalTagsChevron"
                        )
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(
                                    when {
                                        state.removeTagsOnPropEdit -> cs.surfaceContainerLow.copy(alpha = 0.55f)
                                        globalTagsExpanded || globalTagsDirty || state.globalTagFields.hasAnyContent() -> cs.secondaryContainer.copy(alpha = 0.45f)
                                        else -> cs.surfaceContainerLow
                                    }
                                )
                                .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
                                .clickable(enabled = !state.removeTagsOnPropEdit) { globalTagsExpanded = !globalTagsExpanded }
                                .padding(horizontal = 11.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Patch Global XML Tags (--tags global:)",
                                    style = MaterialTheme.typography.labelLarge,
                                    color = if (state.removeTagsOnPropEdit) cs.onSurfaceVariant else cs.onSurface
                                )
                                Text(
                                    text = when {
                                        state.removeTagsOnPropEdit -> "Overridden by Strip All Tags"
                                        globalTagsDirty -> "Modified XML tag fields queued for in-place write"
                                        state.globalTagFields.hasAnyContent() -> "Existing global XML tags loaded from container"
                                        else -> "TITLE, DIRECTOR, DATE_RELEASED, IMDB, SUMMARY"
                                    },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = if (state.removeTagsOnPropEdit) cs.error.copy(alpha = 0.8f) else cs.onSurfaceVariant
                                )
                            }
                            Icon(
                                imageVector = StudioIcons.ChevronDown,
                                contentDescription = null,
                                tint = cs.onSurfaceVariant,
                                modifier = Modifier
                                    .size(16.dp)
                                    .rotate(globalTagChevronRot)
                            )
                        }

                        AnimatedVisibility(
                            visible = globalTagsExpanded && !state.removeTagsOnPropEdit,
                            enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(ExpressiveMotion.defaultEffects()),
                            exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(ExpressiveMotion.fastEffects())
                        ) {
                            Column(
                                modifier = Modifier.padding(top = 10.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                StudioTextField(
                                    value = state.globalTagFields.title,
                                    onValueChange = { v -> onUpdateGlobalTags { it.copy(title = v) } },
                                    label = "TAG: TITLE",
                                    placeholder = "Movie or Episode Title"
                                )
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    StudioTextField(
                                        value = state.globalTagFields.director,
                                        onValueChange = { v -> onUpdateGlobalTags { it.copy(director = v) } },
                                        label = "DIRECTOR",
                                        placeholder = "Director Name",
                                        modifier = Modifier.weight(1.3f)
                                    )
                                    StudioTextField(
                                        value = state.globalTagFields.dateReleased,
                                        onValueChange = { v -> onUpdateGlobalTags { it.copy(dateReleased = v) } },
                                        label = "DATE_RELEASED",
                                        placeholder = "2024",
                                        monospace = true,
                                        modifier = Modifier.weight(0.9f)
                                    )
                                }
                                StudioTextField(
                                    value = state.globalTagFields.imdb,
                                    onValueChange = { v -> onUpdateGlobalTags { it.copy(imdb = v) } },
                                    label = "IMDB ID",
                                    placeholder = "tt15239678",
                                    monospace = true
                                )
                                StudioTextField(
                                    value = state.globalTagFields.summary,
                                    onValueChange = { v -> onUpdateGlobalTags { it.copy(summary = v) } },
                                    label = "SUMMARY",
                                    placeholder = "Synopsis or release notes"
                                )
                            }
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TonalTogglePill(
                            label = "Strip All Tags",
                            selected = state.removeTagsOnPropEdit,
                            onClick = onToggleRemoveTags,
                            modifier = Modifier.weight(1f)
                        )
                        TonalTogglePill(
                            label = "Strip Chapters",
                            selected = state.removeChaptersOnPropEdit,
                            onClick = onToggleRemoveChapters,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }

            // 4. Android 16 Segmented Stack of Track Header Cards (Matroska v4 Flags #20 + Video Geometry/HDR10 #17)
            itemsIndexed(
                items = internalTracks,
                key = { _, it -> "hdr_track_${it.id}" },
                contentType = { _, _ -> "hdr_track_card" }
            ) { idx, track ->
                val isDirty = track.id in dirtyTrackIds
                val shape = segmentedItemShape(idx, internalTracks.size, outer = 22.dp, inner = 5.dp)
                val videoExpanded = track.id in expandedVideoIds
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(IntrinsicSize.Min)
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

                        StudioTextField(
                            value = track.name,
                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(name = v) } },
                            label = "Track Name",
                            placeholder = "Track title"
                        )

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            StudioOptionPickerField(
                                value = track.language,
                                onValueChange = { v -> onUpdateTrack(track.id) { it.copy(language = v) } },
                                label = "ISO Lang",
                                placeholder = "eng",
                                options = ISO_LANGUAGE_OPTIONS,
                                sheetTitle = "Language Code (ISO 639-2)",
                                modifier = Modifier.weight(1f)
                            )
                            StudioOptionPickerField(
                                value = track.languageIetf,
                                onValueChange = { v -> onUpdateTrack(track.id) { it.copy(languageIetf = v) } },
                                label = "BCP 47 (IETF)",
                                placeholder = "en-US / ja-JP",
                                options = BCP47_LANGUAGE_OPTIONS,
                                sheetTitle = "BCP 47 Language (IETF)",
                                allowClear = true,
                                modifier = Modifier.weight(1.2f)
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
                                label = "Enabled",
                                selected = track.trackEnabledFlag,
                                onClick = { onUpdateTrack(track.id) { it.copy(trackEnabledFlag = !it.trackEnabledFlag) } }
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
                            TonalTogglePill(
                                label = "Original",
                                selected = track.originalFlag,
                                onClick = { onUpdateTrack(track.id) { it.copy(originalFlag = !it.originalFlag) } }
                            )
                            TonalTogglePill(
                                label = "Visual Imp.",
                                selected = track.visualImpairedFlag,
                                onClick = { onUpdateTrack(track.id) { it.copy(visualImpairedFlag = !it.visualImpairedFlag) } }
                            )
                            TonalTogglePill(
                                label = "Text Desc.",
                                selected = track.textDescriptionsFlag,
                                onClick = { onUpdateTrack(track.id) { it.copy(textDescriptionsFlag = !it.textDescriptionsFlag) } }
                            )
                        }

                        // Video Geometry, Cropping, 3D Stereo & HDR10 Tag Patching (#17)
                        if (track.type == "video") {
                            Column(modifier = Modifier.fillMaxWidth()) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(if (videoExpanded) cs.secondaryContainer.copy(alpha = 0.4f) else cs.surfaceContainerLow)
                                        .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
                                        .clickable {
                                            expandedVideoIds = if (videoExpanded) expandedVideoIds - track.id else expandedVideoIds + track.id
                                        }
                                        .padding(horizontal = 10.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(
                                        text = "Geometry, Crop, 3D & HDR10 Tags",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = cs.onSurface
                                    )
                                    Icon(
                                        imageVector = StudioIcons.ChevronDown,
                                        contentDescription = null,
                                        tint = cs.onSurfaceVariant,
                                        modifier = Modifier.size(14.dp)
                                    )
                                }

                                AnimatedVisibility(
                                    visible = videoExpanded,
                                    enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(ExpressiveMotion.defaultEffects()),
                                    exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(ExpressiveMotion.fastEffects())
                                ) {
                                    Column(
                                        modifier = Modifier.padding(top = 9.dp),
                                        verticalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                    StudioTextField(
                                        value = track.displayDimensions.orEmpty(),
                                        onValueChange = { v -> onUpdateTrack(track.id) { it.copy(displayDimensions = v) } },
                                        label = "Display Dimensions (WxH)",
                                        placeholder = "3840x2160",
                                        monospace = true
                                    )
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        StudioTextField(
                                            value = track.cropLeft.toString(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(cropLeft = v.toIntOrNull() ?: 0) } },
                                            label = "Crop L",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                        StudioTextField(
                                            value = track.cropTop.toString(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(cropTop = v.toIntOrNull() ?: 0) } },
                                            label = "Crop T",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                        StudioTextField(
                                            value = track.cropRight.toString(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(cropRight = v.toIntOrNull() ?: 0) } },
                                            label = "Crop R",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                        StudioTextField(
                                            value = track.cropBottom.toString(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(cropBottom = v.toIntOrNull() ?: 0) } },
                                            label = "Crop B",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                    }
                                    FlowRow(
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        verticalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        listOf(null to "3D Off", 1 to "Side-by-Side", 3 to "Top-Bottom").forEach { (mode, lbl) ->
                                            TonalTogglePill(
                                                label = lbl,
                                                selected = track.stereoMode == mode,
                                                onClick = { onUpdateTrack(track.id) { it.copy(stereoMode = mode) } },
                                                useSecondary = true
                                            )
                                        }
                                        val isHdr10 = track.colourPrimaries == 9 &&
                                            track.colourTransfer == 16 &&
                                            track.colourMatrix == 9 &&
                                            track.colourRange == 1
                                        TonalTogglePill(
                                            label = if (isHdr10) "HDR10 PQ Active" else "HDR10 PQ Preset",
                                            selected = isHdr10,
                                            onClick = {
                                                onUpdateTrack(track.id) {
                                                    if (isHdr10) {
                                                        it.copy(colourPrimaries = null, colourTransfer = null, colourMatrix = null, colourRange = null)
                                                    } else {
                                                        it.copy(colourPrimaries = 9, colourTransfer = 16, colourMatrix = 9, colourRange = 1)
                                                    }
                                                }
                                            }
                                        )
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        StudioTextField(
                                            value = track.colourPrimaries?.toString().orEmpty(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(colourPrimaries = v.toIntOrNull()) } },
                                            label = "Primaries",
                                            placeholder = "9",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                        StudioTextField(
                                            value = track.colourTransfer?.toString().orEmpty(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(colourTransfer = v.toIntOrNull()) } },
                                            label = "Transfer",
                                            placeholder = "16",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                        StudioTextField(
                                            value = track.colourMatrix?.toString().orEmpty(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(colourMatrix = v.toIntOrNull()) } },
                                            label = "Matrix",
                                            placeholder = "9",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                        StudioTextField(
                                            value = track.colourRange?.toString().orEmpty(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(colourRange = v.toIntOrNull()) } },
                                            label = "Range",
                                            placeholder = "1",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        StudioTextField(
                                            value = track.maxCll?.toString().orEmpty(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(maxCll = v.toIntOrNull()) } },
                                            label = "MaxCLL",
                                            placeholder = "1000",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                        StudioTextField(
                                            value = track.maxFall?.toString().orEmpty(),
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(maxFall = v.toIntOrNull()) } },
                                            label = "MaxFALL",
                                            placeholder = "400",
                                            numeric = true,
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        StudioTextField(
                                            value = track.maxLuminance,
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(maxLuminance = v) } },
                                            label = "Max Lum (cd/m2)",
                                            placeholder = "1000",
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                        StudioTextField(
                                            value = track.minLuminance,
                                            onValueChange = { v -> onUpdateTrack(track.id) { it.copy(minLuminance = v) } },
                                            label = "Min Lum (cd/m2)",
                                            placeholder = "0.005",
                                            monospace = true,
                                            modifier = Modifier.weight(1f)
                                        )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 5. Optional Pro CLI Preview & Custom Flags
            if (state.advancedSettings.proCliModeEnabled) {
                item(key = "hdr_pro_cli") {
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
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Live mkvpropedit Command",
                                style = MaterialTheme.typography.titleMedium,
                                color = cs.onSurface
                            )
                            Row(
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .background(if (copiedPropCli) cs.primaryContainer else cs.surfaceContainerHigh)
                                    .clickable {
                                        clipboard.setText(AnnotatedString(liveCommandPreview))
                                        copiedPropCli = true
                                    }
                                    .padding(horizontal = 9.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Icon(
                                    imageVector = if (copiedPropCli) StudioIcons.Check else StudioIcons.Copy,
                                    contentDescription = null,
                                    tint = if (copiedPropCli) cs.onPrimaryContainer else cs.onSurfaceVariant,
                                    modifier = Modifier.size(12.dp)
                                )
                                Text(
                                    text = if (copiedPropCli) "Copied" else "Copy",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = if (copiedPropCli) cs.onPrimaryContainer else cs.onSurfaceVariant
                                )
                            }
                        }
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(cs.surfaceContainerLow)
                                .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
                                .horizontalScroll(rememberScrollState())
                                .padding(10.dp)
                        ) {
                            Text(
                                text = liveCommandPreview.ifBlank { "mkvpropedit ..." },
                                style = MaterialTheme.typography.bodySmall,
                                fontFamily = StudioMonoFont,
                                color = cs.onSurface,
                                maxLines = 4
                            )
                        }
                        StudioTextField(
                            value = state.customPropEditCliArgs,
                            onValueChange = onCustomCliArgsChange,
                            label = "Custom Extra mkvpropedit Flags",
                            placeholder = "e.g. --edit info --set muxing-application=MKVStudio",
                            monospace = true
                        )
                    }
                }
            }
        }

        val isAtBottom = rememberIsAtEndOfList(listState)
        StickyActionBar(
            summaryTitle = if (totalEdits > 0) "$totalEdits pending change${if (totalEdits == 1) "" else "s"}" else "No unsaved changes",
            summarySubtitle = when {
                state.chaptersModified && !state.removeChaptersOnPropEdit && effectiveOverwrite && state.isDirectFilePath ->
                    "Includes pending chapter changes · Zero-copy patch"
                state.chaptersModified && !state.removeChaptersOnPropEdit ->
                    "Includes pending chapter changes"
                effectiveOverwrite && state.isDirectFilePath ->
                    "Zero-copy EBML patch on disk"
                effectiveOverwrite ->
                    "Instant in-place mkvpropedit"
                else ->
                    "Writes to a new MKV copy"
            },
            buttonLabel = when {
                effectiveOverwrite && state.isDirectFilePath -> "Patch In-Place"
                effectiveOverwrite -> "Overwrite Headers"
                else -> "Save Copy"
            },
            buttonIcon = StudioIcons.Zap,
            enabled = state.isMatroskaContainer,
            bottomClearance = bottomNavInset,
            expanded = isAtBottom,
            modifier = Modifier.align(Alignment.BottomCenter),
            onClick = onApplyInPlace
        )
    }
}
