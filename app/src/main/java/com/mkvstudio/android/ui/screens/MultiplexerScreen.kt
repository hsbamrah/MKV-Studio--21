package com.mkvstudio.android.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.scrollBy
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListItemInfo
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.zIndex
import kotlinx.coroutines.delay
import kotlinx.coroutines.withTimeoutOrNull
import com.mkvstudio.android.data.model.EditableTrack
import com.mkvstudio.android.data.model.RecentFileEntry
import com.mkvstudio.android.data.model.SplitConfig
import com.mkvstudio.android.data.model.SplitMode
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.theme.ExpressiveMotion
import com.mkvstudio.android.ui.theme.LocalStreamPalette
import com.mkvstudio.android.ui.theme.StudioMonoFont
import com.mkvstudio.android.viewmodel.MkvStudioUiState
import java.util.Locale

private val QUICK_ISO_LANGUAGES = listOf(
    "eng", "jpn", "hin", "tam", "tel", "spa", "fre", "ger", "kor", "und"
)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalMaterial3ExpressiveApi::class, ExperimentalLayoutApi::class)
@Composable
fun MultiplexerScreen(
    state: MkvStudioUiState,
    listState: LazyListState,
    estimatedOutputBytes: Long,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit,
    onOpenRecent: (RecentFileEntry) -> Unit,
    onRemoveRecent: (String) -> Unit,
    onClearInput: () -> Unit,
    onAddAudio: () -> Unit,
    onAddSubtitle: () -> Unit,
    onAddMediaFile: () -> Unit,
    onAppendFile: () -> Unit,
    onRemoveAppendedFile: (String) -> Unit,
    onMoveAppendedFile: (Int, Int) -> Unit,
    onReorderAppendedFile: (String, String) -> Unit,
    onAddAttachment: () -> Unit,
    onAddCover: () -> Unit,
    onToggleAttachment: (Int) -> Unit,
    onRemoveAttachment: (Int) -> Unit,
    onSegmentTitleChange: (String) -> Unit,
    onOutputFileNameChange: (String) -> Unit,
    onToggleOverwriteOriginal: (Boolean) -> Unit,
    onUpdateTrack: (Int, (EditableTrack) -> EditableTrack) -> Unit,
    onRemoveTrack: (Int) -> Unit,
    onMoveTrack: (Int, Int) -> Unit,
    onReorderTrack: (Int, Int) -> Unit,
    onSetTrackOrder: (List<Int>) -> Unit = {},
    onBulkSelectTracks: (String?, Boolean) -> Unit,
    onKeepDefaultTracks: (String?) -> Unit,
    onMeasureTrackSize: (Int) -> Unit,
    onUpdateSplit: (SplitConfig) -> Unit,
    onToggleWebmMode: (Boolean) -> Unit,
    onToggleStripGlobalTags: (Boolean) -> Unit,
    onToggleStripTrackTags: (Boolean) -> Unit,
    onToggleGenChaptersOnAppend: (Boolean) -> Unit,
    onCustomCliArgsChange: (String) -> Unit,
    liveCommandPreview: String = "",
    onRefreshStorage: () -> Unit,
    onClearCache: () -> Unit,
    onStartMux: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current
    val fireHaptic = rememberStudioHaptic()
    val clipboard = LocalClipboardManager.current

    // Welcome Canvas empty state when no container is loaded
    if (state.activeFilePath == null && state.tracks.isEmpty()) {
        WelcomeCanvas(
            recentFiles = state.recentFiles,
            bottomNavInset = bottomNavInset,
            onOpenFile = onOpenFile,
            onOpenRecent = onOpenRecent,
            onRemoveRecent = onRemoveRecent
        )
        return
    }

    var editingTrackId by remember(state.activeFilePath) { mutableStateOf<Int?>(null) }
    var showReorderPage by remember(state.activeFilePath) { mutableStateOf(false) }
    var trackFilter by remember(state.activeFilePath) { mutableStateOf<String?>(null) }
    var titleDrawerOpen by remember { mutableStateOf(false) }
    var appendExpanded by remember { mutableStateOf(false) }
    var attachmentsExpanded by remember { mutableStateOf(false) }
    var splittingExpanded by remember { mutableStateOf(false) }
    var outputOptionsExpanded by remember { mutableStateOf(false) }
    var proCliExpanded by remember { mutableStateOf(false) }
    var copiedMuxCli by remember { mutableStateOf(false) }
    var storageExpanded by remember { mutableStateOf(false) }

    LaunchedEffect(copiedMuxCli) {
        if (copiedMuxCli) {
            kotlinx.coroutines.delay(1500)
            copiedMuxCli = false
        }
    }

    val (selectedCount, videoCount, audioCount, subCount) = remember(state.tracks) {
        var sel = 0; var v = 0; var a = 0; var s = 0
        for (t in state.tracks) {
            if (t.selectedForMux) sel++
            when (t.type) {
                "video" -> v++
                "audio" -> a++
                "subtitles" -> s++
            }
        }
        intArrayOf(sel, v, a, s)
    }
    val filteredTracks = remember(state.tracks, trackFilter) {
        if (trackFilter == null) state.tracks else state.tracks.filter { it.type == trackFilter }
    }
    var draggingTrackId by remember(state.activeFilePath) { mutableStateOf<Int?>(null) }
    var trackDesiredTopY by remember(state.activeFilePath) { mutableFloatStateOf(0f) }
    var trackFingerStartTopY by remember(state.activeFilePath) { mutableFloatStateOf(0f) }
    var trackFingerDeltaY by remember(state.activeFilePath) { mutableFloatStateOf(0f) }
    var trackStackMinTopY by remember(state.activeFilePath) { mutableFloatStateOf(0f) }
    var trackStackMaxBottomY by remember(state.activeFilePath) { mutableFloatStateOf(0f) }
    var trackDraggedHeight by remember(state.activeFilePath) { mutableFloatStateOf(0f) }
    var trackSwapPendingFromOffset by remember(state.activeFilePath) { mutableStateOf<Int?>(null) }
    val latestFilteredTracks by rememberUpdatedState(filteredTracks)
    val latestOnReorderTrack by rememberUpdatedState(onReorderTrack)

    val density = LocalDensity.current
    val appendGapPx = remember(density) { with(density) { 2.5.dp.toPx() } }
    var draggingAppendId by remember(state.activeFilePath) { mutableStateOf<String?>(null) }
    var appendDragOffsetY by remember(state.activeFilePath) { mutableFloatStateOf(0f) }
    var appendSwapPendingFromIdx by remember(state.activeFilePath) { mutableStateOf<Int?>(null) }
    val appendItemHeights = remember(state.activeFilePath) { HashMap<String, Int>() }
    val latestAppendedFiles by rememberUpdatedState(state.appendedFiles)
    val latestOnReorderAppendedFile by rememberUpdatedState(onReorderAppendedFile)
    val latestFireHaptic by rememberUpdatedState(fireHaptic)
    val hasInputLoaded = state.activeFilePath != null || state.tracks.isNotEmpty()
    val isSplitActive = state.splitConfig.mode != SplitMode.NONE
    val canOverwrite = state.activeFilePath != null &&
        state.isMatroskaContainer &&
        !isSplitActive &&
        (state.isDirectFilePath || !state.activeFileUri.isNullOrBlank())
    val effectiveOverwrite = state.overwriteOriginal && canOverwrite

    val safetyMarginBytes = 32L * 1024L * 1024L
    val requiredBytes = if (estimatedOutputBytes > 0L) estimatedOutputBytes + safetyMarginBytes else 0L
    val lowSpaceWarning = requiredBytes > 0L && state.availableStorageBytes > 0L && state.availableStorageBytes < requiredBytes

    val containerBadge = remember(state.containerType, state.activeFileName) {
        when {
            state.containerType.contains("WebM", ignoreCase = true) -> "WEBM"
            state.containerType.contains("Matroska", ignoreCase = true) -> "MKV"
            state.containerType.contains("MP4", ignoreCase = true) ||
                state.containerType.contains("QuickTime", ignoreCase = true) -> "MP4"
            else -> state.activeFileName.substringAfterLast('.', "MEDIA").uppercase().take(5)
        }
    }

    val coverAmbient = rememberCoverAmbientColor(state.coverPreviewPath)
    val heroAccentColor = coverAmbient ?: cs.primary
    val videoBytes = remember(state.tracks) { state.tracks.filter { it.type == "video" }.sumOf { it.sizeBytes ?: 0L } }
    val audioBytes = remember(state.tracks) { state.tracks.filter { it.type == "audio" }.sumOf { it.sizeBytes ?: 0L } }
    val subBytes = remember(state.tracks) { state.tracks.filter { it.type == "subtitles" }.sumOf { it.sizeBytes ?: 0L } }
    val attBytes = remember(state.attachments) { state.attachments.sumOf { it.sizeBytes } }
    val fullIndexById = remember(state.tracks) {
        state.tracks.withIndex().associate { (i, t) -> t.id to i }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            userScrollEnabled = draggingTrackId == null && draggingAppendId == null,
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(
                start = 14.dp,
                end = 14.dp,
                top = 8.dp,
                bottom = bottomNavInset + 92.dp
            ),
            verticalArrangement = Arrangement.spacedBy(0.dp)
        ) {
            // 1. Expressive Media Summary Hero Card with Subtle Tonal Accent Wash & Composition Bar
            item(key = "media_summary_strip") {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heroAccentCard(shape = CardShape24, accentColor = heroAccentColor)
                        .padding(14.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            if (state.coverPreviewPath != null) {
                                CoverThumbnail(
                                    path = state.coverPreviewPath,
                                    width = 44.dp,
                                    height = 60.dp
                                )
                            }
                            Column(
                                modifier = Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = state.activeFileName,
                                    style = MaterialTheme.typography.titleLarge,
                                    color = cs.onSurface,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                FlowRow(
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    MicroChip(label = containerBadge, emphasized = true, monospace = true)
                                    if (state.durationSeconds > 0L) {
                                        MicroChip(label = formatDuration(state.durationSeconds), monospace = true)
                                    }
                                    if (state.fileSizeBytes > 0L) {
                                        MicroChip(label = formatBytes(state.fileSizeBytes), monospace = true)
                                    }
                                    MicroChip(label = "${state.tracks.size} tracks")
                                }
                            }
                            Box(
                                modifier = Modifier
                                    .size(26.dp)
                                    .clip(CircleShape)
                                    .background(cs.surfaceContainerHigh)
                                    .border(1.dp, cardHairlineColor(), CircleShape)
                                    .expressivePressClickable(pressedScale = 0.88f) {
                                        onClearInput()
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = StudioIcons.Close,
                                    contentDescription = "Remove input",
                                    tint = cs.onSurfaceVariant,
                                    modifier = Modifier.size(13.dp)
                                )
                            }
                        }

                        // Visual Container Composition Breakdown Bar
                        ContainerCompositionBar(
                            videoBytes = videoBytes,
                            audioBytes = audioBytes,
                            subtitleBytes = subBytes,
                            attachmentBytes = attBytes
                        )

                        // Unspaced wrapper prevents phantom lower-border spacing jump when Title & File closes
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(PillShape12)
                                        .background(
                                            if (effectiveOverwrite) cs.primaryContainer.copy(alpha = 0.55f)
                                            else cs.surfaceContainerLow
                                        )
                                        .border(
                                            1.dp,
                                            if (effectiveOverwrite) cs.primary.copy(alpha = 0.4f) else cardHairlineColor(),
                                            PillShape12
                                        )
                                        .clickable(enabled = canOverwrite) {
                                            fireHaptic(if (!state.overwriteOriginal) StudioHaptic.TOGGLE_ON else StudioHaptic.TOGGLE_OFF)
                                            onToggleOverwriteOriginal(!state.overwriteOriginal)
                                        }
                                        .padding(horizontal = 10.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(7.dp)
                                ) {
                                    ExpressiveCheckBox(
                                        checked = effectiveOverwrite,
                                        onCheckedChange = { if (canOverwrite) onToggleOverwriteOriginal(it) }
                                    )
                                    Text(
                                        text = when {
                                            isSplitActive -> "Overwrite off (split)"
                                            !state.isMatroskaContainer -> "Remux to new MKV"
                                            effectiveOverwrite -> "Overwrite original MKV"
                                            else -> "Save as new MKV"
                                        },
                                        style = MaterialTheme.typography.labelMedium,
                                        color = if (effectiveOverwrite) cs.onPrimaryContainer else cs.onSurfaceVariant,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }

                                Row(
                                    modifier = Modifier
                                        .clip(PillShape12)
                                        .background(if (titleDrawerOpen) cs.secondaryContainer else cs.surfaceContainerHigh)
                                        .border(1.dp, cardHairlineColor(), PillShape12)
                                        .clickable {
                                            fireHaptic(StudioHaptic.TICK)
                                            titleDrawerOpen = !titleDrawerOpen
                                        }
                                        .padding(horizontal = 10.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Text(
                                        text = "Title & File",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = if (titleDrawerOpen) cs.onSecondaryContainer else cs.onSurfaceVariant
                                    )
                                    Icon(
                                        imageVector = StudioIcons.ChevronDown,
                                        contentDescription = null,
                                        tint = if (titleDrawerOpen) cs.onSecondaryContainer else cs.onSurfaceVariant,
                                        modifier = Modifier.size(13.dp)
                                    )
                                }
                            }

                            AnimatedVisibility(
                                visible = titleDrawerOpen,
                                enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(tween(150)),
                                exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(tween(110))
                            ) {
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(top = 10.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    StudioTextField(
                                        value = state.segmentTitle,
                                        onValueChange = onSegmentTitleChange,
                                        label = "Segment Title",
                                        placeholder = "Movie or Episode Title"
                                    )
                                    if (!effectiveOverwrite) {
                                        StudioTextField(
                                            value = state.outputFileName,
                                            onValueChange = onOutputFileNameChange,
                                            label = "Output Filename (.mkv)",
                                            placeholder = "output_muxed.mkv",
                                            monospace = true
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 2. Official Material 3 Expressive 1.5 HorizontalFloatingToolbar (+ expandable squircle-to-circle More toggle)
            item(key = "toolstrip") {
                var moreActionsOpen by remember { mutableStateOf(false) }
                val fireHaptic = rememberStudioHaptic()
                val moreAngle by animateFloatAsState(
                    targetValue = if (moreActionsOpen) 90f else 0f,
                    animationSpec = ExpressiveMotion.fastSpatial(),
                    label = "MoreAngle"
                )
                val moreRadius by animateDpAsState(
                    targetValue = if (moreActionsOpen) 22.dp else 15.dp,
                    animationSpec = ExpressiveMotion.fastSpatial(),
                    label = "MoreRadius"
                )

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        HorizontalFloatingToolbar(
                            expanded = true,
                            colors = FloatingToolbarDefaults.standardFloatingToolbarColors(
                                toolbarContainerColor = cs.surfaceContainerHigh,
                                toolbarContentColor = cs.onSurface
                            ),
                            contentPadding = PaddingValues(horizontal = 4.dp, vertical = 4.dp),
                            modifier = Modifier
                                .weight(1f)
                                .border(1.dp, cardHairlineColor(), CircleShape)
                        ) {
                            ToolstripButton(
                                label = "Audio",
                                icon = StudioIcons.Audio,
                                tint = sp.audioFg,
                                onClick = onAddAudio,
                                modifier = Modifier.weight(1f)
                            )
                            ToolstripButton(
                                label = "Sub",
                                icon = StudioIcons.Subtitles,
                                tint = sp.subtitleFg,
                                onClick = onAddSubtitle,
                                modifier = Modifier.weight(1f)
                            )
                            ToolstripButton(
                                label = "File",
                                icon = StudioIcons.Video,
                                tint = sp.videoFg,
                                onClick = onAddMediaFile,
                                modifier = Modifier.weight(1f)
                            )
                            ToolstripButton(
                                label = "Append",
                                icon = StudioIcons.Link,
                                tint = cs.primary,
                                onClick = onAppendFile,
                                modifier = Modifier.weight(1f)
                            )
                        }
                        // Detached Expressive squircle-to-circle morphing More toggle
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(RoundedCornerShape(moreRadius))
                                .background(if (moreActionsOpen) cs.primaryContainer else cs.surfaceContainerHigh)
                                .border(
                                    width = 1.dp,
                                    color = if (moreActionsOpen) cs.primary.copy(alpha = 0.35f) else cardHairlineColor(),
                                    shape = RoundedCornerShape(moreRadius)
                                )
                                .expressivePressClickable(pressedScale = 0.92f) {
                                    fireHaptic(if (moreActionsOpen) StudioHaptic.TOGGLE_OFF else StudioHaptic.TOGGLE_ON)
                                    moreActionsOpen = !moreActionsOpen
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = StudioIcons.MoreHoriz,
                                contentDescription = "More actions",
                                tint = if (moreActionsOpen) cs.onPrimaryContainer else cs.onSurfaceVariant,
                                modifier = Modifier
                                    .size(20.dp)
                                    .rotate(moreAngle)
                            )
                        }
                    }

                    AnimatedVisibility(
                        visible = moreActionsOpen,
                        enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(tween(140)),
                        exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(tween(110))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 6.dp),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Row(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(CircleShape)
                                    .background(cs.primaryContainer)
                                    .clickable {
                                        fireHaptic(StudioHaptic.CONFIRM)
                                        moreActionsOpen = false
                                        onAddCover()
                                    }
                                    .padding(horizontal = 12.dp, vertical = 9.dp),
                                horizontalArrangement = Arrangement.Center,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(StudioIcons.Image, null, tint = cs.onPrimaryContainer, modifier = Modifier.size(15.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "+ Cover Art",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = cs.onPrimaryContainer,
                                    maxLines = 1
                                )
                            }
                            Row(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(CircleShape)
                                    .background(cs.secondaryContainer)
                                    .clickable {
                                        fireHaptic(StudioHaptic.CONFIRM)
                                        moreActionsOpen = false
                                        onAddAttachment()
                                    }
                                    .padding(horizontal = 12.dp, vertical = 9.dp),
                                horizontalArrangement = Arrangement.Center,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(StudioIcons.Paperclip, null, tint = cs.onSecondaryContainer, modifier = Modifier.size(15.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "+ Attachment",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = cs.onSecondaryContainer,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }

            // 3. Connected Morphing ButtonGroup Track Filters & Bulk Selection Bar
            if (state.tracks.isNotEmpty()) {
                item(key = "track_filters") {
                    val filterOptions = listOf(null, "video", "audio", "subtitles")
                    val filterIdx = filterOptions.indexOf(trackFilter).coerceAtLeast(0)
                    Column(
                        modifier = Modifier.padding(top = 10.dp, bottom = 6.dp),
                        verticalArrangement = Arrangement.spacedBy(7.dp)
                    ) {
                        ExpressiveConnectedButtonGroup(
                            items = listOf(
                                "All (${state.tracks.size})",
                                "Video ($videoCount)",
                                "Audio ($audioCount)",
                                "Subs ($subCount)"
                            ),
                            selectedIndex = filterIdx,
                            onSelect = { idx ->
                                val picked = filterOptions[idx]
                                trackFilter = if (idx > 0 && trackFilter == picked) null else picked
                            }
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "$selectedCount of ${state.tracks.size} selected · Tap to edit",
                                style = MaterialTheme.typography.bodySmall,
                                color = cs.onSurfaceVariant,
                                modifier = Modifier.weight(1f),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(9.dp)
                            ) {
                                Text(
                                    text = "All",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = cs.primary,
                                    modifier = Modifier.clickable { onBulkSelectTracks(trackFilter, true) }
                                )
                                Text(
                                    text = "None",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = cs.onSurfaceVariant,
                                    modifier = Modifier.clickable { onBulkSelectTracks(trackFilter, false) }
                                )
                                Text(
                                    text = "Defaults",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = cs.tertiary,
                                    modifier = Modifier.clickable { onKeepDefaultTracks(trackFilter) }
                                )
                                if (state.tracks.size > 1) {
                                    Row(
                                        modifier = Modifier
                                            .clip(CircleShape)
                                            .background(cs.secondaryContainer)
                                            .expressivePressClickable(pressedScale = 0.94f) {
                                                showReorderPage = true
                                            }
                                            .padding(horizontal = 9.dp, vertical = 4.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                                    ) {
                                        Icon(
                                            imageVector = StudioIcons.DragHandle,
                                            contentDescription = "Reorder tracks",
                                            tint = cs.onSecondaryContainer,
                                            modifier = Modifier.size(12.dp)
                                        )
                                        Text(
                                            text = "Reorder",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                            color = cs.onSecondaryContainer
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 4. Android 16 Segmented Card Stack of Tracks
            itemsIndexed(
                items = filteredTracks,
                key = { _, track -> "mux_track_${track.id}" },
                contentType = { _, _ -> "mux_track_card" }
            ) { idx, track ->
                val fullIdx = fullIndexById[track.id] ?: -1
                val isDragging = draggingTrackId == track.id
                val cardShape = segmentedItemShape(idx, filteredTracks.size, outer = 22.dp, inner = 5.dp)

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .zIndex(if (isDragging) 1f else 0f)
                        .graphicsLayer {
                            if (isDragging) {
                                val curItem = listState.layoutInfo.visibleItemsInfo
                                    .firstOrNull { it.key == "mux_track_${track.id}" }
                                translationY = if (curItem != null) {
                                    trackDesiredTopY - curItem.offset.toFloat()
                                } else 0f
                                scaleX = 1.02f
                                scaleY = 1.02f
                            }
                        }
                        .padding(top = if (idx == 0) 0.dp else 2.5.dp)
                        .alpha(if (track.selectedForMux) 1f else 0.56f)
                        .clip(cardShape)
                        .background(if (isDragging) cs.surfaceContainerHighest else cs.surfaceContainer)
                        .border(
                            width = if (isDragging) 1.5.dp else 1.dp,
                            color = if (isDragging) cs.primary else cardHairlineColor(),
                            shape = cardShape
                        )
                        .clickable { if (draggingTrackId == null) editingTrackId = track.id }
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 11.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(9.dp)
                    ) {
                        ExpressiveCheckBox(
                            checked = track.selectedForMux,
                            onCheckedChange = { checked ->
                                onUpdateTrack(track.id) { it.copy(selectedForMux = checked) }
                            }
                        )
                        StreamTypeBadge(type = track.type, size = 32.dp)

                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    text = track.name.ifBlank { "${track.codec} #${track.sourceTrackId}" },
                                    style = MaterialTheme.typography.titleMedium,
                                    color = cs.onSurface,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.weight(1f, fill = false)
                                )
                                TrackSizeButton(
                                    sizeBytes = track.sizeBytes,
                                    containerSizeBytes = state.fileSizeBytes,
                                    isEstimated = track.isSizeEstimated,
                                    isCalculating = track.isCalculatingSize,
                                    onMeasureSize = { onMeasureTrackSize(track.id) }
                                )
                            }

                            // Clean wrapped micro-badges
                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                val shortCodecLabel = remember(track.codec) {
                                    val c = track.codec.trim()
                                    val u = c.uppercase()
                                    when {
                                        "HEVC" in u || "H.265" in u -> "HEVC"
                                        "AVC" in u || "H.264" in u -> "H.264"
                                        "SUBSTATION" in u -> "SSA"
                                        "SUBRIP" in u || u == "SRT" -> "SRT"
                                        "HDMV PGS" in u || "PGS" in u -> "PGS"
                                        "MPEG-4P2" in u -> "MPEG-4"
                                        else -> c.substringBefore('/').trim().take(12)
                                    }
                                }
                                MicroChip(label = shortCodecLabel, monospace = true)
                                MicroChip(label = track.language.uppercase(), monospace = true)
                                track.pixelDimensions?.let { MicroChip(label = it, monospace = true) }
                                track.audioChannels?.let { ch ->
                                    val chLabel = when (ch) {
                                        1 -> "1.0"
                                        2 -> "2.0"
                                        6 -> "5.1"
                                        8 -> "7.1"
                                        else -> "${ch}ch"
                                    }
                                    MicroChip(label = chLabel, monospace = true)
                                }
                                if (track.defaultTrack) {
                                    MicroChip(label = "DEFAULT", emphasized = true)
                                }
                                if (track.forcedTrack) {
                                    MicroChip(
                                        label = "FORCED",
                                        tintBg = sp.warningBg,
                                        tintFg = sp.warningFg
                                    )
                                }
                                if (track.hearingImpairedFlag) {
                                    MicroChip(label = "SDH", emphasized = true)
                                }
                                if (track.commentaryFlag) {
                                    MicroChip(label = "COMMENTARY")
                                }
                                if (track.delayMs != 0) {
                                    MicroChip(
                                        label = "${if (track.delayMs > 0) "+" else ""}${track.delayMs}ms",
                                        monospace = true,
                                        tintBg = cs.secondaryContainer,
                                        tintFg = cs.onSecondaryContainer
                                    )
                                }
                                if (track.isExternal) {
                                    MicroChip(
                                        label = "EXT",
                                        tintBg = cs.primaryContainer,
                                        tintFg = cs.onPrimaryContainer
                                    )
                                }
                            }
                        }

                        // Tactile drag-to-reorder handle (+ remove for external tracks)
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(2.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(width = 32.dp, height = 40.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (isDragging) cs.primaryContainer else cs.surfaceContainerHigh)
                                    .semantics {
                                        val actions = mutableListOf<CustomAccessibilityAction>()
                                        if (fullIdx > 0) {
                                            actions.add(CustomAccessibilityAction("Move up") {
                                                onMoveTrack(track.id, -1)
                                                true
                                            })
                                        }
                                        if (fullIdx >= 0 && fullIdx < state.tracks.lastIndex) {
                                            actions.add(CustomAccessibilityAction("Move down") {
                                                onMoveTrack(track.id, 1)
                                                true
                                            })
                                        }
                                        customActions = actions
                                    }
                                    .pointerInput(track.id) {
                                        detectDragGestures(
                                            onDragStart = {
                                                val list = latestFilteredTracks
                                                if (list.size < 2) return@detectDragGestures
                                                val visibleItems = listState.layoutInfo.visibleItemsInfo
                                                val curInfo = visibleItems.firstOrNull { it.key == "mux_track_${track.id}" }
                                                    ?: return@detectDragGestures
                                                val trackKeys = list.map { "mux_track_${it.id}" }.toSet()
                                                val visibleTracks = visibleItems.filter { it.key in trackKeys }
                                                if (visibleTracks.isEmpty()) return@detectDragGestures
                                                draggingTrackId = track.id
                                                trackFingerStartTopY = curInfo.offset.toFloat()
                                                trackFingerDeltaY = 0f
                                                trackDraggedHeight = curInfo.size.toFloat()
                                                trackStackMinTopY = visibleTracks.minOf { it.offset }.toFloat()
                                                trackStackMaxBottomY = visibleTracks.maxOf { it.offset + it.size }.toFloat()
                                                trackDesiredTopY = curInfo.offset.toFloat()
                                                trackSwapPendingFromOffset = null
                                                latestFireHaptic(StudioHaptic.GESTURE_ACTIVATE)
                                            },
                                            onDragEnd = {
                                                draggingTrackId = null
                                                trackDesiredTopY = 0f
                                                trackFingerDeltaY = 0f
                                                trackSwapPendingFromOffset = null
                                            },
                                            onDragCancel = {
                                                draggingTrackId = null
                                                trackDesiredTopY = 0f
                                                trackFingerDeltaY = 0f
                                                trackSwapPendingFromOffset = null
                                            },
                                            onDrag = { change, dragAmount ->
                                                change.consume()
                                                if (draggingTrackId != track.id) return@detectDragGestures
                                                trackFingerDeltaY += dragAmount.y
                                                val maxTop = (trackStackMaxBottomY - trackDraggedHeight)
                                                    .coerceAtLeast(trackStackMinTopY)
                                                val clampedTop = (trackFingerStartTopY + trackFingerDeltaY)
                                                    .coerceIn(trackStackMinTopY, maxTop)
                                                trackDesiredTopY = clampedTop

                                                val visibleItems = listState.layoutInfo.visibleItemsInfo
                                                val curInfo = visibleItems.firstOrNull { it.key == "mux_track_${track.id}" }
                                                    ?: return@detectDragGestures
                                                if (trackSwapPendingFromOffset != null) {
                                                    if (curInfo.offset == trackSwapPendingFromOffset) return@detectDragGestures
                                                    trackSwapPendingFromOffset = null
                                                }
                                                val list = latestFilteredTracks
                                                val curIdx = list.indexOfFirst { it.id == track.id }
                                                if (curIdx < 0) return@detectDragGestures
                                                val desiredBottomY = clampedTop + curInfo.size.toFloat()
                                                if (dragAmount.y > 0f && curIdx < list.lastIndex) {
                                                    val next = list[curIdx + 1]
                                                    val nextInfo = visibleItems.firstOrNull { it.key == "mux_track_${next.id}" }
                                                    if (nextInfo != null && desiredBottomY > nextInfo.offset + nextInfo.size * 0.55f) {
                                                        val firstIdx = listState.firstVisibleItemIndex
                                                        val firstOff = listState.firstVisibleItemScrollOffset
                                                        trackSwapPendingFromOffset = curInfo.offset
                                                        latestOnReorderTrack(track.id, next.id)
                                                        listState.requestScrollToItem(firstIdx, firstOff)
                                                        latestFireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                                        return@detectDragGestures
                                                    }
                                                }
                                                if (dragAmount.y < 0f && curIdx > 0) {
                                                    val prev = list[curIdx - 1]
                                                    val prevInfo = visibleItems.firstOrNull { it.key == "mux_track_${prev.id}" }
                                                    if (prevInfo != null && clampedTop < prevInfo.offset + prevInfo.size * 0.45f) {
                                                        val firstIdx = listState.firstVisibleItemIndex
                                                        val firstOff = listState.firstVisibleItemScrollOffset
                                                        trackSwapPendingFromOffset = curInfo.offset
                                                        latestOnReorderTrack(track.id, prev.id)
                                                        listState.requestScrollToItem(firstIdx, firstOff)
                                                        latestFireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                                    }
                                                }
                                            }
                                        )
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = StudioIcons.DragHandle,
                                    contentDescription = "Drag to reorder track",
                                    tint = if (isDragging) cs.onPrimaryContainer else cs.onSurfaceVariant,
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                            if (track.isExternal) {
                                Box(
                                    modifier = Modifier
                                        .size(24.dp)
                                        .clip(CircleShape)
                                        .clickable { onRemoveTrack(track.id) },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = StudioIcons.Trash,
                                        contentDescription = "Remove external track",
                                        tint = cs.error,
                                        modifier = Modifier.size(13.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // 5. Collapsible Accordion: Append / Join Files
            item(key = "accordion_append") {
                StudioAccordionCard(
                    title = "Append / Join Files",
                    badge = if (state.appendedFiles.isEmpty()) "None" else "+${state.appendedFiles.size} part(s)",
                    icon = StudioIcons.Link,
                    expanded = appendExpanded || state.appendedFiles.isNotEmpty(),
                    onToggle = { appendExpanded = !appendExpanded },
                    badgeHighlighted = state.appendedFiles.isNotEmpty(),
                    modifier = Modifier.padding(top = 10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Join matching MKV/MP4 parts sequentially (+).",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant,
                            modifier = Modifier.weight(1f)
                        )
                        Row(
                            modifier = Modifier
                                .clip(PillShape12)
                                .background(cs.secondaryContainer)
                                .clickable(onClick = onAppendFile)
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(StudioIcons.Plus, null, tint = cs.onSecondaryContainer, modifier = Modifier.size(14.dp))
                            Text("Append", style = MaterialTheme.typography.labelMedium, color = cs.onSecondaryContainer)
                        }
                    }
                    if (state.appendedFiles.isNotEmpty()) {
                        Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                            state.appendedFiles.forEachIndexed { idx, part ->
                                val isPartDragging = draggingAppendId == part.id
                                val shape = segmentedItemShape(idx, state.appendedFiles.size, outer = 16.dp, inner = 4.dp)
                                key(part.id) {
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .zIndex(if (isPartDragging) 1f else 0f)
                                            .onSizeChanged { appendItemHeights[part.id] = it.height }
                                            .graphicsLayer {
                                                if (isPartDragging) {
                                                    translationY = appendDragOffsetY
                                                    scaleX = 1.02f
                                                    scaleY = 1.02f
                                                }
                                            }
                                            .clip(shape)
                                            .background(if (isPartDragging) cs.surfaceContainerHighest else cs.surfaceContainerLow)
                                            .border(
                                                width = if (isPartDragging) 1.5.dp else 1.dp,
                                                color = if (isPartDragging) cs.primary else cardHairlineColor(),
                                                shape = shape
                                            )
                                            .padding(horizontal = 10.dp, vertical = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        MicroChip(label = "+${idx + 1}", emphasized = true, monospace = true)
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                text = part.displayName,
                                                style = MaterialTheme.typography.labelLarge,
                                                color = cs.onSurface,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = formatBytes(part.sizeBytes),
                                                style = MaterialTheme.typography.bodySmall,
                                                color = cs.onSurfaceVariant
                                            )
                                        }
                                        Box(
                                            modifier = Modifier
                                                .size(width = 30.dp, height = 32.dp)
                                                .clip(RoundedCornerShape(9.dp))
                                                .background(if (isPartDragging) cs.primaryContainer else cs.surfaceContainerHigh)
                                                .semantics {
                                                    val actions = mutableListOf<CustomAccessibilityAction>()
                                                    if (idx > 0) {
                                                        actions.add(CustomAccessibilityAction("Move up") {
                                                            onMoveAppendedFile(idx, -1)
                                                            true
                                                        })
                                                    }
                                                    if (idx < state.appendedFiles.lastIndex) {
                                                        actions.add(CustomAccessibilityAction("Move down") {
                                                            onMoveAppendedFile(idx, 1)
                                                            true
                                                        })
                                                    }
                                                    customActions = actions
                                                }
                                                .pointerInput(part.id) {
                                                    detectDragGestures(
                                                        onDragStart = {
                                                            if (latestAppendedFiles.size < 2) return@detectDragGestures
                                                            draggingAppendId = part.id
                                                            appendDragOffsetY = 0f
                                                            appendSwapPendingFromIdx = null
                                                            latestFireHaptic(StudioHaptic.GESTURE_ACTIVATE)
                                                        },
                                                        onDragEnd = {
                                                            draggingAppendId = null
                                                            appendDragOffsetY = 0f
                                                            appendSwapPendingFromIdx = null
                                                        },
                                                        onDragCancel = {
                                                            draggingAppendId = null
                                                            appendDragOffsetY = 0f
                                                            appendSwapPendingFromIdx = null
                                                        },
                                                        onDrag = { change, dragAmount ->
                                                            change.consume()
                                                            if (draggingAppendId != part.id) return@detectDragGestures
                                                            val list = latestAppendedFiles
                                                            val curIdx = list.indexOfFirst { it.id == part.id }
                                                            if (curIdx < 0) return@detectDragGestures
                                                            if (appendSwapPendingFromIdx != null) {
                                                                if (curIdx == appendSwapPendingFromIdx) {
                                                                    appendDragOffsetY += dragAmount.y
                                                                    return@detectDragGestures
                                                                }
                                                                appendSwapPendingFromIdx = null
                                                            }
                                                            val curH = (appendItemHeights[part.id] ?: 96).toFloat()
                                                            val aboveSpan = (0 until curIdx).sumOf { i ->
                                                                ((appendItemHeights[list[i].id] ?: curH.toInt()) + appendGapPx).toDouble()
                                                            }.toFloat()
                                                            val belowSpan = ((curIdx + 1)..list.lastIndex).sumOf { i ->
                                                                ((appendItemHeights[list[i].id] ?: curH.toInt()) + appendGapPx).toDouble()
                                                            }.toFloat()
                                                            appendDragOffsetY = (appendDragOffsetY + dragAmount.y)
                                                                .coerceIn(-aboveSpan, belowSpan)
                                                            if (appendDragOffsetY > 0f && curIdx < list.lastIndex) {
                                                                val next = list[curIdx + 1]
                                                                val nextStep = (appendItemHeights[next.id] ?: curH.toInt()).toFloat() + appendGapPx
                                                                if (appendDragOffsetY > nextStep * 0.55f) {
                                                                    appendSwapPendingFromIdx = curIdx
                                                                    latestOnReorderAppendedFile(part.id, next.id)
                                                                    latestFireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                                                    appendDragOffsetY -= nextStep
                                                                }
                                                            } else if (appendDragOffsetY < 0f && curIdx > 0) {
                                                                val prev = list[curIdx - 1]
                                                                val prevStep = (appendItemHeights[prev.id] ?: curH.toInt()).toFloat() + appendGapPx
                                                                if (appendDragOffsetY < -prevStep * 0.55f) {
                                                                    appendSwapPendingFromIdx = curIdx
                                                                    latestOnReorderAppendedFile(part.id, prev.id)
                                                                    latestFireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                                                    appendDragOffsetY += prevStep
                                                                }
                                                            }
                                                        }
                                                    )
                                                },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(
                                                StudioIcons.DragHandle,
                                                "Drag to reorder appended file",
                                                tint = if (isPartDragging) cs.onPrimaryContainer else cs.onSurfaceVariant,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        }
                                        Box(
                                            modifier = Modifier
                                                .size(28.dp)
                                                .clip(CircleShape)
                                                .clickable { onRemoveAppendedFile(part.id) },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(StudioIcons.Trash, "Remove", tint = cs.error, modifier = Modifier.size(14.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 6. Collapsible Accordion: Attachments & Cover Art (with live thumbnail)
            item(key = "accordion_attachments") {
                val hasCover = state.coverPreviewPath != null ||
                    state.attachments.any { it.fileName.startsWith("cover.", true) }
                val attBadge = when {
                    state.attachments.isEmpty() -> "None"
                    hasCover -> "Cover · ${state.attachments.size}"
                    else -> "${state.attachments.size} file(s)"
                }
                StudioAccordionCard(
                    title = "Attachments & Cover",
                    badge = attBadge,
                    icon = StudioIcons.Paperclip,
                    expanded = attachmentsExpanded,
                    onToggle = { attachmentsExpanded = !attachmentsExpanded },
                    badgeHighlighted = state.attachments.isNotEmpty(),
                    modifier = Modifier.padding(top = 10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        CoverThumbnail(
                            path = state.coverPreviewPath,
                            width = 48.dp,
                            height = 64.dp
                        )
                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = if (hasCover) "Cover art ready for MKV container" else "Add cover art or embed ASS fonts",
                                style = MaterialTheme.typography.bodySmall,
                                color = cs.onSurfaceVariant
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    modifier = Modifier
                                        .clip(PillShape12)
                                        .background(cs.primaryContainer)
                                        .clickable(onClick = onAddCover)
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
                                        .clickable(onClick = onAddAttachment)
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

                    if (state.attachments.isNotEmpty()) {
                        Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                            state.attachments.forEachIndexed { idx, att ->
                                val isCover = att.fileName.startsWith("cover.", ignoreCase = true)
                                val shape = segmentedItemShape(idx, state.attachments.size, outer = 16.dp, inner = 4.dp)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(shape)
                                        .background(cs.surfaceContainerLow)
                                        .border(1.dp, cardHairlineColor(), shape)
                                        .padding(horizontal = 10.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    ExpressiveCheckBox(
                                        checked = att.enabled,
                                        onCheckedChange = { onToggleAttachment(att.id) }
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(5.dp)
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
                                            text = "${att.contentType} · ${formatBytes(att.sizeBytes)}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = cs.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                    if (att.isExternal) {
                                        Box(
                                            modifier = Modifier
                                                .size(26.dp)
                                                .clip(CircleShape)
                                                .expressivePressClickable(pressedScale = 0.90f) {
                                                    onRemoveAttachment(att.id)
                                                },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(StudioIcons.Trash, "Remove", tint = cs.error, modifier = Modifier.size(14.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 7. Collapsible Accordion: Output Splitting
            item(key = "accordion_splitting") {
                val splitBadge = when (state.splitConfig.mode) {
                    SplitMode.NONE -> "Off"
                    SplitMode.CHAPTERS -> "Chapters"
                    else -> "${state.splitConfig.mode.label}: ${state.splitConfig.value}"
                }
                StudioAccordionCard(
                    title = "Output Splitting",
                    badge = splitBadge,
                    icon = StudioIcons.Scissors,
                    expanded = splittingExpanded,
                    onToggle = { splittingExpanded = !splittingExpanded },
                    badgeHighlighted = isSplitActive,
                    modifier = Modifier.padding(top = 10.dp)
                ) {
                    val availableSplitModes = remember(state.advancedSettings.trimClipEnabled) {
                        SplitMode.entries.filter { it != SplitMode.PARTS || state.advancedSettings.trimClipEnabled }
                    }
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        availableSplitModes.forEach { mode ->
                            TonalTogglePill(
                                label = mode.label,
                                selected = state.splitConfig.mode == mode,
                                onClick = {
                                    val defaultVal = when (mode) {
                                        SplitMode.SIZE -> "4000M"
                                        SplitMode.DURATION -> "00:30:00"
                                        SplitMode.TIMESTAMPS -> "00:15:00,00:45:00"
                                        SplitMode.PARTS -> "00:01:00-00:05:00,+00:10:00-00:12:30"
                                        else -> ""
                                    }
                                    onUpdateSplit(state.splitConfig.copy(mode = mode, value = defaultVal))
                                },
                                useSecondary = true
                            )
                        }
                    }

                    if (state.splitConfig.mode != SplitMode.NONE && state.splitConfig.mode != SplitMode.CHAPTERS) {
                        StudioTextField(
                            value = state.splitConfig.value,
                            onValueChange = { onUpdateSplit(state.splitConfig.copy(value = it)) },
                            label = when (state.splitConfig.mode) {
                                SplitMode.SIZE -> "Part Size (e.g. 4000M, 2G)"
                                SplitMode.DURATION -> "Part Duration (e.g. 00:30:00)"
                                SplitMode.PARTS -> "Trim Ranges (--split parts:, + merges)"
                                else -> "Timestamps (comma-separated)"
                            },
                            monospace = true
                        )
                    }
                    if (isSplitActive) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            StudioTextField(
                                value = if (state.splitConfig.maxFiles > 0) state.splitConfig.maxFiles.toString() else "",
                                onValueChange = { raw ->
                                    onUpdateSplit(state.splitConfig.copy(maxFiles = raw.toIntOrNull() ?: 0))
                                },
                                label = "Max files (0 = unlimited)",
                                numeric = true,
                                modifier = Modifier.weight(1f)
                            )
                            Row(
                                modifier = Modifier
                                    .padding(top = 18.dp)
                                    .clip(PillShape12)
                                    .background(cs.surfaceContainerLow)
                                    .border(1.dp, cardHairlineColor(), PillShape12)
                                    .clickable {
                                        onUpdateSplit(state.splitConfig.copy(linkFiles = !state.splitConfig.linkFiles))
                                    }
                                    .padding(horizontal = 10.dp, vertical = 9.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                ExpressiveCheckBox(
                                    checked = state.splitConfig.linkFiles,
                                    onCheckedChange = { onUpdateSplit(state.splitConfig.copy(linkFiles = it)) }
                                )
                                Text("Link parts", style = MaterialTheme.typography.labelMedium, color = cs.onSurface)
                            }
                        }
                    }
                }
            }

            // 7b. Optional Advanced Accordion: WebM, Tag Sanitizer & Auto-Chapters
            if (state.advancedSettings.subWebmSanitizerEnabled) {
                item(key = "accordion_output_options") {
                    val activeOpts = listOf(
                        state.muxWebmMode,
                        state.muxStripGlobalTags,
                        state.muxStripTrackTags,
                        state.muxGenerateChaptersOnAppend
                    ).count { it }
                    StudioAccordionCard(
                        title = "Output Options & Sanitizer",
                        badge = if (activeOpts == 0) "Default" else "$activeOpts active",
                        icon = StudioIcons.Sliders,
                        expanded = outputOptionsExpanded || activeOpts > 0,
                        onToggle = { outputOptionsExpanded = !outputOptionsExpanded },
                        badgeHighlighted = activeOpts > 0,
                        modifier = Modifier.padding(top = 10.dp)
                    ) {
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            TonalTogglePill(
                                label = "WebM Mode (--webm)",
                                selected = state.muxWebmMode,
                                onClick = { onToggleWebmMode(!state.muxWebmMode) }
                            )
                            TonalTogglePill(
                                label = "Strip Global Tags",
                                selected = state.muxStripGlobalTags,
                                onClick = { onToggleStripGlobalTags(!state.muxStripGlobalTags) }
                            )
                            TonalTogglePill(
                                label = "Strip Track Tags",
                                selected = state.muxStripTrackTags,
                                onClick = { onToggleStripTrackTags(!state.muxStripTrackTags) }
                            )
                            TonalTogglePill(
                                label = "Auto-Chapters on Append",
                                selected = state.muxGenerateChaptersOnAppend,
                                onClick = { onToggleGenChaptersOnAppend(!state.muxGenerateChaptersOnAppend) }
                            )
                        }
                    }
                }
            }

            // 7c. Optional Advanced Accordion: Live CLI Preview & Custom Extra Flags
            if (state.advancedSettings.proCliModeEnabled) {
                item(key = "accordion_pro_cli") {
                    StudioAccordionCard(
                        title = "Pro CLI & Custom Flags",
                        badge = if (state.customMuxCliArgs.isNotBlank()) "Custom" else "Default",
                        icon = StudioIcons.Terminal,
                        expanded = proCliExpanded || state.customMuxCliArgs.isNotBlank(),
                        onToggle = { proCliExpanded = !proCliExpanded },
                        badgeHighlighted = state.customMuxCliArgs.isNotBlank(),
                        modifier = Modifier.padding(top = 10.dp)
                    ) {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Live mkvmerge Command",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = cs.onSurfaceVariant
                                )
                                Row(
                                    modifier = Modifier
                                        .clip(CircleShape)
                                        .background(if (copiedMuxCli) cs.primaryContainer else cs.surfaceContainerHigh)
                                        .clickable {
                                            clipboard.setText(AnnotatedString(liveCommandPreview))
                                            copiedMuxCli = true
                                        }
                                        .padding(horizontal = 9.dp, vertical = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Icon(
                                        imageVector = if (copiedMuxCli) StudioIcons.Check else StudioIcons.Copy,
                                        contentDescription = null,
                                        tint = if (copiedMuxCli) cs.onPrimaryContainer else cs.onSurfaceVariant,
                                        modifier = Modifier.size(12.dp)
                                    )
                                    Text(
                                        text = if (copiedMuxCli) "Copied" else "Copy",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (copiedMuxCli) cs.onPrimaryContainer else cs.onSurfaceVariant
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
                                    text = liveCommandPreview.ifBlank { "mkvmerge ..." },
                                    style = MaterialTheme.typography.bodySmall,
                                    fontFamily = StudioMonoFont,
                                    color = cs.onSurface,
                                    maxLines = 4
                                )
                            }
                            StudioTextField(
                                value = state.customMuxCliArgs,
                                onValueChange = onCustomCliArgsChange,
                                label = "Custom Extra CLI Flags (optional)",
                                placeholder = "e.g. --clusters-in-meta-seek --engage no_cue_duration",
                                monospace = true
                            )
                        }
                    }
                }
            }

            // 8. Collapsible Accordion: Pre-Mux Storage & Cache
            item(key = "accordion_storage") {
                val storageBadge = if (lowSpaceWarning) {
                    "Low space"
                } else {
                    "${formatBytes(state.availableStorageBytes)} free"
                }
                StudioAccordionCard(
                    title = "Storage Check",
                    badge = storageBadge,
                    icon = StudioIcons.Database,
                    expanded = storageExpanded || lowSpaceWarning,
                    onToggle = { storageExpanded = !storageExpanded },
                    badgeHighlighted = lowSpaceWarning,
                    modifier = Modifier.padding(top = 10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = "Estimated output: ${if (estimatedOutputBytes > 0L) formatBytes(estimatedOutputBytes) else "—"}",
                                style = MaterialTheme.typography.bodyMedium,
                                color = cs.onSurface
                            )
                            Text(
                                text = "Available free space: ${formatBytes(state.availableStorageBytes)}",
                                style = MaterialTheme.typography.bodySmall,
                                color = if (lowSpaceWarning) cs.error else cs.onSurfaceVariant
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Box(
                                modifier = Modifier
                                    .size(30.dp)
                                    .clip(CircleShape)
                                    .background(cs.surfaceContainerHigh)
                                    .expressivePressClickable(pressedScale = 0.90f) { onRefreshStorage() },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(StudioIcons.Refresh, "Refresh", tint = cs.onSurfaceVariant, modifier = Modifier.size(14.dp))
                            }
                            if (state.cacheUsageBytes > 0L) {
                                Box(
                                    modifier = Modifier
                                        .clip(PillShape12)
                                        .background(cs.secondaryContainer)
                                        .clickable(onClick = onClearCache)
                                        .padding(horizontal = 10.dp, vertical = 7.dp)
                                ) {
                                    Text(
                                        text = "Clear ${formatBytes(state.cacheUsageBytes)}",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = cs.onSecondaryContainer
                                    )
                                }
                            }
                        }
                    }
                    if (lowSpaceWarning) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(cs.errorContainer)
                                .padding(10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(StudioIcons.Warning, null, tint = cs.onErrorContainer, modifier = Modifier.size(16.dp))
                            Text(
                                text = "Not enough free space for safe muxing. Free up at least ${formatBytes(requiredBytes - state.availableStorageBytes)}.",
                                style = MaterialTheme.typography.bodySmall,
                                color = cs.onErrorContainer
                            )
                        }
                    }
                }
            }

        }

        val muxBtnLabel = when {
            lowSpaceWarning -> "Low Storage"
            effectiveOverwrite -> "Mux & Overwrite"
            state.appendedFiles.isNotEmpty() -> "Mux & Join"
            else -> "Start Mux"
        }
        val muxSummaryTitle = if (estimatedOutputBytes > 0L) {
            "~${formatBytes(estimatedOutputBytes)} · $selectedCount/${state.tracks.size} tracks"
        } else {
            "$selectedCount/${state.tracks.size} tracks selected"
        }
        val muxSummarySub = when {
            lowSpaceWarning -> "Needs ${formatBytes(requiredBytes)} free"
            effectiveOverwrite -> "Replaces ${state.activeFileName}"
            isSplitActive -> "Split mode: ${state.splitConfig.mode.label}"
            else -> state.outputFileName
        }

        val isAtBottom = rememberIsAtEndOfList(listState)
        StickyActionBar(
            summaryTitle = muxSummaryTitle,
            summarySubtitle = muxSummarySub,
            buttonLabel = muxBtnLabel,
            buttonIcon = StudioIcons.Play,
            enabled = hasInputLoaded && selectedCount > 0 && !lowSpaceWarning,
            isError = lowSpaceWarning,
            bottomClearance = bottomNavInset,
            expanded = isAtBottom,
            modifier = Modifier.align(Alignment.BottomCenter),
            onClick = onStartMux
        )
    }

    if (showReorderPage && state.tracks.isNotEmpty()) {
        ReorderTracksDialog(
            tracks = state.tracks,
            onDismiss = { showReorderPage = false },
            onSaveOrder = { orderedIds ->
                onSetTrackOrder(orderedIds)
                showReorderPage = false
            }
        )
    }

    // Track Properties Editor Bottom Sheet with Quick ISO Language Chips
    val trackToEdit = editingTrackId?.let { id -> state.tracks.firstOrNull { it.id == id } }
    if (trackToEdit != null) {
        ModalBottomSheet(
            onDismissRequest = { editingTrackId = null },
            containerColor = cs.surfaceContainerLow,
            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
            dragHandle = {
                BottomSheetDefaults.DragHandle(color = cs.onSurfaceVariant.copy(alpha = 0.35f))
            }
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .imePadding()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 18.dp, vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    StreamTypeBadge(type = trackToEdit.type, size = 34.dp)
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Track #${trackToEdit.sourceTrackId} Properties",
                            style = MaterialTheme.typography.titleLarge,
                            color = cs.onSurface
                        )
                        Text(
                            text = "${trackToEdit.codec} · ${trackToEdit.sourceLabel}",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    Box(
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(cs.surfaceContainerHigh)
                            .expressivePressClickable(pressedScale = 0.90f) { editingTrackId = null },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(StudioIcons.Close, "Close", tint = cs.onSurfaceVariant, modifier = Modifier.size(14.dp))
                    }
                }

                StudioTextField(
                    value = trackToEdit.name,
                    onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(name = v) } },
                    label = "Track Name",
                    placeholder = "e.g. English Dolby Atmos 7.1"
                )

                // Quick ISO 639-2 Language Picker Chips
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = "Quick Language (ISO 639-2)",
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.onSurfaceVariant
                    )
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        QUICK_ISO_LANGUAGES.forEach { code ->
                            TonalTogglePill(
                                label = code.uppercase(),
                                selected = trackToEdit.language.equals(code, ignoreCase = true),
                                onClick = {
                                    onUpdateTrack(trackToEdit.id) { it.copy(language = code) }
                                }
                            )
                        }
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    StudioOptionPickerField(
                        value = trackToEdit.language,
                        onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(language = v) } },
                        label = "Language Code",
                        placeholder = "eng / jpn / hin",
                        options = ISO_LANGUAGE_OPTIONS,
                        sheetTitle = "Language Code (ISO 639-2)",
                        modifier = Modifier.weight(1.15f)
                    )
                    var delayDraft by remember(trackToEdit.id) { mutableStateOf(trackToEdit.delayMs.toString()) }
                    StudioTextField(
                        value = delayDraft,
                        onValueChange = { raw ->
                            val filtered = buildString {
                                raw.forEachIndexed { idx, ch ->
                                    if (ch.isDigit() || (ch == '-' && idx == 0)) append(ch)
                                }
                            }
                            delayDraft = filtered
                            val parsed = if (filtered.isEmpty() || filtered == "-") 0 else filtered.toIntOrNull()
                            if (parsed != null) {
                                onUpdateTrack(trackToEdit.id) { it.copy(delayMs = parsed) }
                            }
                        },
                        label = "Delay (ms)",
                        placeholder = "0 or -150",
                        monospace = true,
                        modifier = Modifier.weight(0.85f)
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    StudioTextField(
                        value = trackToEdit.stretchFactor,
                        onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(stretchFactor = v) } },
                        label = "Stretch Factor",
                        placeholder = "e.g. 24000/23976",
                        monospace = true,
                        modifier = Modifier.weight(1f)
                    )
                    if (trackToEdit.type == "video") {
                        StudioTextField(
                            value = trackToEdit.displayDimensions.orEmpty(),
                            onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(displayDimensions = v) } },
                            label = "Display Dims",
                            placeholder = "3840x2160",
                            monospace = true,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }

                if (state.advancedSettings.matroskaV4FlagsEnabled) {
                    StudioOptionPickerField(
                        value = trackToEdit.languageIetf,
                        onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(languageIetf = v) } },
                        label = "BCP 47 Language IETF",
                        placeholder = "Select e.g. en-US, ja-JP, hi-IN",
                        options = BCP47_LANGUAGE_OPTIONS,
                        sheetTitle = "BCP 47 Language (IETF)",
                        allowClear = true
                    )
                }

                Text(
                    text = "Track Flags",
                    style = MaterialTheme.typography.bodySmall,
                    color = cs.onSurfaceVariant
                )
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    TonalTogglePill(
                        label = "Default",
                        selected = trackToEdit.defaultTrack,
                        onClick = { onUpdateTrack(trackToEdit.id) { it.copy(defaultTrack = !it.defaultTrack) } }
                    )
                    TonalTogglePill(
                        label = "Forced",
                        selected = trackToEdit.forcedTrack,
                        onClick = { onUpdateTrack(trackToEdit.id) { it.copy(forcedTrack = !it.forcedTrack) } }
                    )
                    TonalTogglePill(
                        label = "Enabled",
                        selected = trackToEdit.trackEnabledFlag,
                        onClick = { onUpdateTrack(trackToEdit.id) { it.copy(trackEnabledFlag = !it.trackEnabledFlag) } }
                    )
                    TonalTogglePill(
                        label = "SDH / HI",
                        selected = trackToEdit.hearingImpairedFlag,
                        onClick = { onUpdateTrack(trackToEdit.id) { it.copy(hearingImpairedFlag = !it.hearingImpairedFlag) } }
                    )
                    TonalTogglePill(
                        label = "Commentary",
                        selected = trackToEdit.commentaryFlag,
                        onClick = { onUpdateTrack(trackToEdit.id) { it.copy(commentaryFlag = !it.commentaryFlag) } }
                    )
                    if (state.advancedSettings.matroskaV4FlagsEnabled) {
                        TonalTogglePill(
                            label = "Original",
                            selected = trackToEdit.originalFlag,
                            onClick = { onUpdateTrack(trackToEdit.id) { it.copy(originalFlag = !it.originalFlag) } }
                        )
                        TonalTogglePill(
                            label = "Visual Imp.",
                            selected = trackToEdit.visualImpairedFlag,
                            onClick = { onUpdateTrack(trackToEdit.id) { it.copy(visualImpairedFlag = !it.visualImpairedFlag) } }
                        )
                        TonalTogglePill(
                            label = "Text Desc.",
                            selected = trackToEdit.textDescriptionsFlag,
                            onClick = { onUpdateTrack(trackToEdit.id) { it.copy(textDescriptionsFlag = !it.textDescriptionsFlag) } }
                        )
                    }
                }

                if (state.advancedSettings.audioAdvancedEnabled && trackToEdit.type == "audio") {
                    Text(
                        text = "Advanced Audio Options",
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.onSurfaceVariant
                    )
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        TonalTogglePill(
                            label = "Strip Core (--reduce-to-core)",
                            selected = trackToEdit.reduceToCore,
                            onClick = { onUpdateTrack(trackToEdit.id) { it.copy(reduceToCore = !it.reduceToCore) } },
                            useSecondary = true
                        )
                        TonalTogglePill(
                            label = "HE-AAC SBR (--aac-is-sbr)",
                            selected = trackToEdit.aacIsSbr,
                            onClick = { onUpdateTrack(trackToEdit.id) { it.copy(aacIsSbr = !it.aacIsSbr) } },
                            useSecondary = true
                        )
                    }
                }

                if (state.advancedSettings.subWebmSanitizerEnabled && trackToEdit.type == "subtitles") {
                    StudioOptionPickerField(
                        value = trackToEdit.subCharset,
                        onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(subCharset = v) } },
                        label = "Subtitle Charset (--sub-charset)",
                        placeholder = "Select e.g. UTF-8, Windows-1252, Shift_JIS",
                        options = SUBTITLE_CHARSET_OPTIONS,
                        sheetTitle = "Subtitle Charset (--sub-charset)",
                        allowClear = true
                    )
                }

                if (state.advancedSettings.videoGeometryHdrEnabled && trackToEdit.type == "video") {
                    Text(
                        text = "Video FPS, Cropping, 3D & HDR10",
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.onSurfaceVariant
                    )
                    StudioTextField(
                        value = trackToEdit.defaultDuration,
                        onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(defaultDuration = v) } },
                        label = "Default Duration / FPS",
                        placeholder = "e.g. 24000/1001p, 25p, 60p",
                        monospace = true
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        StudioTextField(
                            value = trackToEdit.cropLeft.toString(),
                            onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(cropLeft = v.toIntOrNull() ?: 0) } },
                            label = "Crop L",
                            numeric = true,
                            monospace = true,
                            modifier = Modifier.weight(1f)
                        )
                        StudioTextField(
                            value = trackToEdit.cropTop.toString(),
                            onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(cropTop = v.toIntOrNull() ?: 0) } },
                            label = "Crop T",
                            numeric = true,
                            monospace = true,
                            modifier = Modifier.weight(1f)
                        )
                        StudioTextField(
                            value = trackToEdit.cropRight.toString(),
                            onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(cropRight = v.toIntOrNull() ?: 0) } },
                            label = "Crop R",
                            numeric = true,
                            monospace = true,
                            modifier = Modifier.weight(1f)
                        )
                        StudioTextField(
                            value = trackToEdit.cropBottom.toString(),
                            onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(cropBottom = v.toIntOrNull() ?: 0) } },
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
                                selected = trackToEdit.stereoMode == mode,
                                onClick = { onUpdateTrack(trackToEdit.id) { it.copy(stereoMode = mode) } },
                                useSecondary = true
                            )
                        }
                        val isHdr10Preset = trackToEdit.colourPrimaries == 9 &&
                            trackToEdit.colourTransfer == 16 &&
                            trackToEdit.colourMatrix == 9 &&
                            trackToEdit.colourRange == 1
                        TonalTogglePill(
                            label = if (isHdr10Preset) "HDR10 PQ Active" else "Apply HDR10 PQ",
                            selected = isHdr10Preset,
                            onClick = {
                                onUpdateTrack(trackToEdit.id) {
                                    if (isHdr10Preset) {
                                        it.copy(colourPrimaries = null, colourTransfer = null, colourMatrix = null, colourRange = null)
                                    } else {
                                        it.copy(colourPrimaries = 9, colourTransfer = 16, colourMatrix = 9, colourRange = 1)
                                    }
                                }
                            }
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        StudioTextField(
                            value = trackToEdit.maxCll?.toString().orEmpty(),
                            onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(maxCll = v.toIntOrNull()) } },
                            label = "MaxCLL (nits)",
                            placeholder = "1000",
                            numeric = true,
                            monospace = true,
                            modifier = Modifier.weight(1f)
                        )
                        StudioTextField(
                            value = trackToEdit.maxFall?.toString().orEmpty(),
                            onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(maxFall = v.toIntOrNull()) } },
                            label = "MaxFALL (nits)",
                            placeholder = "400",
                            numeric = true,
                            monospace = true,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }

                Text(
                    text = "Header Compression",
                    style = MaterialTheme.typography.bodySmall,
                    color = cs.onSurfaceVariant
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("default" to "Default", "none" to "None", "zlib" to "Zlib").forEach { (value, label) ->
                        TonalTogglePill(
                            label = label,
                            selected = trackToEdit.compression == value,
                            onClick = { onUpdateTrack(trackToEdit.id) { it.copy(compression = value) } },
                            useSecondary = true,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
                if (trackToEdit.type != "subtitles" && trackToEdit.compression == "zlib") {
                    Text(
                        text = "Warning: zlib header compression on ${trackToEdit.type} tracks breaks many hardware players and TVs.",
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.error
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))
            }
        }
    }
}

@Composable
private fun ToolstripButton(
    label: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    tint: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val cs = MaterialTheme.colorScheme
    Column(
        modifier = modifier
            .clip(CircleShape)
            .expressivePressClickable(pressedScale = 0.92f) {
                onClick()
            }
            .padding(vertical = 6.dp, horizontal = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(2.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = tint,
            modifier = Modifier.size(15.dp)
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = cs.onSurface,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun WelcomeCanvas(
    recentFiles: List<RecentFileEntry>,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit,
    onOpenRecent: (RecentFileEntry) -> Unit,
    onRemoveRecent: (String) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val minContentHeight = maxHeight
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = minContentHeight)
                .verticalScroll(rememberScrollState())
                .padding(start = 18.dp, end = 18.dp, top = 20.dp, bottom = bottomNavInset + 22.dp),
            verticalArrangement = if (recentFiles.isEmpty()) Arrangement.Center else Arrangement.spacedBy(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            if (recentFiles.isNotEmpty()) {
                Spacer(modifier = Modifier.height(6.dp))
            }

            // Hero Open Card with subtle tonal accent wash, rotating SoftBurst Halo & capability chips
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .heroAccentCard(shape = CardShape24)
                    .padding(horizontal = 22.dp, vertical = 26.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                ExpressiveSoftBurstBadge(
                    containerColor = cs.primaryContainer.copy(alpha = 0.55f),
                    contentColor = cs.primary,
                    size = 82.dp,
                    rotateSlowly = false
                ) {
                    StudioLogoMark(size = 48.dp)
                }
                Text(
                    text = "Open a Media Container",
                    style = MaterialTheme.typography.displaySmall,
                    color = cs.onSurface,
                    textAlign = TextAlign.Center
                )
                Text(
                    text = "Losslessly remux MKV, WebM, or MP4 streams, edit headers in-place, embed cover art, and extract tracks directly on-device.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = cs.onSurfaceVariant,
                    textAlign = TextAlign.Center
                )

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    MicroChip(label = "Lossless Remux", emphasized = false)
                    MicroChip(label = "In-Place Edit", emphasized = false)
                    MicroChip(label = "Stream Extract", emphasized = false)
                }

            Spacer(modifier = Modifier.height(2.dp))

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CircleShape)
                    .background(cs.primary)
                    .expressivePressClickable(pressedScale = 0.96f) {
                        onOpenFile()
                    }
                    .padding(vertical = 13.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = StudioIcons.FolderOpen,
                    contentDescription = null,
                    tint = cs.onPrimary,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Open MKV / WebM / MP4",
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                    color = cs.onPrimary
                )
            }
        }

        // Android 16 Segmented Recent Files Stack
        if (recentFiles.isNotEmpty()) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(7.dp)
                ) {
                    Icon(
                        imageVector = StudioIcons.History,
                        contentDescription = null,
                        tint = cs.primary,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = "Recent Files",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface
                    )
                }
                Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                    recentFiles.forEachIndexed { idx, entry ->
                        val shape = segmentedItemShape(idx, recentFiles.size, outer = 20.dp, inner = 5.dp)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(shape)
                                .background(cs.surfaceContainer)
                                .border(1.dp, cardHairlineColor(), shape)
                                .expressivePressClickable(pressedScale = 0.98f) {
                                    onOpenRecent(entry)
                                }
                                .padding(horizontal = 12.dp, vertical = 11.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(cs.primaryContainer.copy(alpha = 0.65f)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = StudioIcons.Layers,
                                    contentDescription = null,
                                    tint = cs.onPrimaryContainer,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = entry.displayName,
                                    style = MaterialTheme.typography.labelLarge,
                                    color = cs.onSurface,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = "${entry.containerType} · ${formatBytes(entry.sizeBytes)}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = cs.onSurfaceVariant
                                )
                            }
                            Box(
                                modifier = Modifier
                                    .size(26.dp)
                                    .clip(CircleShape)
                                    .expressivePressClickable(pressedScale = 0.90f) {
                                        onRemoveRecent(entry.uriString)
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = StudioIcons.Close,
                                    contentDescription = "Remove from recents",
                                    tint = cs.onSurfaceVariant,
                                    modifier = Modifier.size(13.dp)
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

@Composable
private fun ReorderTracksDialog(
    tracks: List<EditableTrack>,
    onDismiss: () -> Unit,
    onSaveOrder: (List<Int>) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val fireHaptic = rememberStudioHaptic()
    val density = LocalDensity.current

    val initialIds = remember(tracks) { tracks.map { it.id } }
    var draft by remember(tracks) { mutableStateOf(tracks) }
    val hasChanges by remember {
        derivedStateOf { draft.map { it.id } != initialIds }
    }

    val reorderListState = rememberLazyListState()
    var boxHeightPx by remember { mutableFloatStateOf(0f) }
    var draggingId by remember { mutableStateOf<Int?>(null) }
    var desiredTopInBox by remember { mutableFloatStateOf(0f) }
    var grabOffsetY by remember { mutableFloatStateOf(0f) }
    var draggedHeight by remember { mutableFloatStateOf(0f) }
    val latestDraft by rememberUpdatedState(draft)
    val latestFireHaptic by rememberUpdatedState(fireHaptic)

    val edgeZonePx = remember(density) { with(density) { 96.dp.toPx() } }
    val maxAutoScrollPx = remember(density) { with(density) { 26.dp.toPx() } }
    val gripZoneWidthPx = remember(density) { with(density) { 58.dp.toPx() } }
    val upDownZoneWidthPx = remember(density) { with(density) { 128.dp.toPx() } }
    val defaultRowHeightPx = remember(density) { with(density) { 58.dp.toPx() } }

    fun moveDraftItem(fromIdx: Int, toIdx: Int) {
        if (fromIdx !in draft.indices || toIdx !in draft.indices || fromIdx == toIdx) return
        val copy = draft.toMutableList()
        val item = copy.removeAt(fromIdx)
        copy.add(toIdx, item)
        draft = copy
    }

    fun moveActiveToFinger(activeId: Int) {
        val info = reorderListState.layoutInfo
        val visible = info.visibleItemsInfo
        if (visible.isEmpty()) return
        val list = latestDraft
        val curIdx = list.indexOfFirst { it.id == activeId }
        if (curIdx < 0) return

        val itemCenterInBox = desiredTopInBox + draggedHeight / 2f
        val contentCenterY = itemCenterInBox + info.viewportStartOffset.toFloat()

        val targetItem = visible.firstOrNull { item ->
            contentCenterY >= item.offset && contentCenterY <= item.offset + item.size
        } ?: run {
            val first = visible.first()
            val last = visible.last()
            when {
                contentCenterY < first.offset -> first
                contentCenterY > last.offset + last.size -> last
                else -> null
            }
        } ?: return

        val targetIdx = targetItem.index
        if (targetIdx == curIdx || targetIdx !in list.indices) return

        val firstIdx = reorderListState.firstVisibleItemIndex
        val firstOff = reorderListState.firstVisibleItemScrollOffset
        val copy = list.toMutableList()
        val moved = copy.removeAt(curIdx)
        copy.add(targetIdx, moved)
        draft = copy
        val anchorIdx = if (curIdx < firstIdx && targetIdx >= firstIdx) {
            (firstIdx - 1).coerceAtLeast(0)
        } else {
            firstIdx
        }
        reorderListState.requestScrollToItem(anchorIdx, firstOff)
        latestFireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
    }

    fun startReorderDrag(trackId: Int, hitItem: LazyListItemInfo, downBoxY: Float) {
        if (latestDraft.size < 2 || draggingId != null) return
        val info = reorderListState.layoutInfo
        val h = hitItem.size.toFloat().coerceAtLeast(defaultRowHeightPx)
        val itemTopInBox = hitItem.offset.toFloat() - info.viewportStartOffset.toFloat()
        val maxTop = (boxHeightPx - h).coerceAtLeast(0f)
        val clampedTop = itemTopInBox.coerceIn(0f, maxTop)
        draggingId = trackId
        draggedHeight = h
        desiredTopInBox = clampedTop
        grabOffsetY = (downBoxY - clampedTop).coerceIn(0f, h)
        latestFireHaptic(StudioHaptic.GESTURE_ACTIVATE)
    }

    fun updateReorderDrag(trackId: Int, pointerBoxY: Float) {
        if (draggingId != trackId) return
        val maxTop = (boxHeightPx - draggedHeight).coerceAtLeast(0f)
        desiredTopInBox = (pointerBoxY - grabOffsetY).coerceIn(0f, maxTop)
        moveActiveToFinger(trackId)
    }

    fun endReorderDrag() {
        draggingId = null
        desiredTopInBox = 0f
        grabOffsetY = 0f
    }

    // Continuous auto-scroll + direct slot tracking when holding near top/bottom (e.g. #45 -> #1)
    LaunchedEffect(draggingId) {
        val activeId = draggingId ?: return@LaunchedEffect
        while (draggingId == activeId) {
            val vpHeight = boxHeightPx
            val itemCenterInBox = desiredTopInBox + draggedHeight / 2f
            val scrollDelta = when {
                vpHeight > 0f && itemCenterInBox < edgeZonePx && reorderListState.canScrollBackward -> {
                    val ratio = ((edgeZonePx - itemCenterInBox) / edgeZonePx).coerceIn(0.20f, 1f)
                    -maxAutoScrollPx * ratio
                }
                vpHeight > 0f && itemCenterInBox > vpHeight - edgeZonePx && reorderListState.canScrollForward -> {
                    val ratio = ((itemCenterInBox - (vpHeight - edgeZonePx)) / edgeZonePx).coerceIn(0.20f, 1f)
                    maxAutoScrollPx * ratio
                }
                else -> 0f
            }
            if (scrollDelta != 0f) {
                reorderListState.scrollBy(scrollDelta)
            }
            moveActiveToFinger(activeId)
            delay(16L)
        }
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(
            usePlatformDefaultWidth = false,
            decorFitsSystemWindows = false
        )
    ) {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = cs.surface
        ) {
            Column(modifier = Modifier.fillMaxSize()) {
                // Pinned full-screen header
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(cs.surfaceContainerLow)
                        .statusBarsPadding()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(cs.surfaceContainerHigh)
                                .border(1.dp, cardHairlineColor(), CircleShape)
                                .expressivePressClickable(pressedScale = 0.90f) { onDismiss() },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = StudioIcons.Close,
                                contentDescription = "Close",
                                tint = cs.onSurfaceVariant,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Reorder Tracks",
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold,
                                color = cs.onSurface,
                                maxLines = 1
                            )
                            Text(
                                text = "${draft.size} tracks · ${if (hasChanges) "Unsaved changes" else "Hold row or drag grip"}",
                                style = MaterialTheme.typography.bodySmall,
                                color = if (hasChanges) cs.primary else cs.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                        Row(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(if (hasChanges) cs.primary else cs.surfaceContainerHigh)
                                .then(
                                    if (hasChanges) {
                                        Modifier.expressivePressClickable(pressedScale = 0.94f) {
                                            fireHaptic(StudioHaptic.CONFIRM)
                                            onSaveOrder(draft.map { it.id })
                                        }
                                    } else {
                                        Modifier
                                    }
                                )
                                .padding(horizontal = 14.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Icon(
                                imageVector = StudioIcons.Check,
                                contentDescription = null,
                                tint = if (hasChanges) cs.onPrimary else cs.onSurfaceVariant.copy(alpha = 0.55f),
                                modifier = Modifier.size(15.dp)
                            )
                            Text(
                                text = "Save",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.Bold,
                                color = if (hasChanges) cs.onPrimary else cs.onSurfaceVariant.copy(alpha = 0.55f)
                            )
                        }
                    }

                    // Quick sort helpers
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(start = 14.dp, end = 14.dp, bottom = 10.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(cs.secondaryContainer)
                                .expressivePressClickable(pressedScale = 0.95f) {
                                    val orderRank = mapOf("video" to 0, "audio" to 1, "subtitles" to 2)
                                    draft = draft.sortedBy { orderRank[it.type] ?: 3 }
                                    fireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                }
                                .padding(horizontal = 12.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Text(
                                text = "Group: Video · Audio · Subs",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = cs.onSecondaryContainer
                            )
                        }
                        if (hasChanges) {
                            Row(
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .background(cs.surfaceContainerHigh)
                                    .border(1.dp, cardHairlineColor(), CircleShape)
                                    .expressivePressClickable(pressedScale = 0.95f) {
                                        val byId = draft.associateBy { it.id }
                                        draft = initialIds.mapNotNull { byId[it] }
                                        fireHaptic(StudioHaptic.TOGGLE_OFF)
                                    }
                                    .padding(horizontal = 12.dp, vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                Icon(
                                    imageVector = StudioIcons.Refresh,
                                    contentDescription = "Reset order",
                                    tint = cs.onSurfaceVariant,
                                    modifier = Modifier.size(13.dp)
                                )
                                Text(
                                    text = "Reset",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = cs.onSurfaceVariant
                                )
                            }
                        }
                    }
                    HorizontalDivider(color = cardHairlineColor(), thickness = 1.dp)
                }

                // Drag handler lives on this permanent outer Box (never disposed by LazyColumn recycling)
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .onSizeChanged { boxHeightPx = it.height.toFloat() }
                        .pointerInput(Unit) {
                            val touchSlopSq = viewConfiguration.touchSlop * viewConfiguration.touchSlop
                            val longPressTimeout = viewConfiguration.longPressTimeoutMillis
                            awaitEachGesture {
                                val down = awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
                                if (latestDraft.size < 2) return@awaitEachGesture
                                val info = reorderListState.layoutInfo
                                val downContentY = down.position.y + info.viewportStartOffset.toFloat()
                                val hitItem = info.visibleItemsInfo.firstOrNull { item ->
                                    downContentY >= item.offset - 2f && downContentY <= item.offset + item.size + 2f
                                } ?: return@awaitEachGesture
                                val hitTrack = latestDraft.getOrNull(hitItem.index) ?: return@awaitEachGesture

                                val distFromRight = size.width - down.position.x
                                val isOnGrip = distFromRight in 0f..gripZoneWidthPx
                                val isOnArrows = distFromRight > gripZoneWidthPx && distFromRight <= upDownZoneWidthPx

                                var startedDrag = false
                                if (isOnGrip) {
                                    down.consume()
                                    startReorderDrag(hitTrack.id, hitItem, down.position.y)
                                    startedDrag = true
                                } else if (!isOnArrows) {
                                    val cancelled = withTimeoutOrNull(longPressTimeout) {
                                        var waiting = true
                                        var cancelledEarly = false
                                        while (waiting) {
                                            val event = awaitPointerEvent(pass = PointerEventPass.Initial)
                                            val change = event.changes.firstOrNull { it.id == down.id }
                                            if (change == null || !change.pressed) {
                                                cancelledEarly = true
                                                waiting = false
                                            } else {
                                                val dx = change.position.x - down.position.x
                                                val dy = change.position.y - down.position.y
                                                if (dx * dx + dy * dy > touchSlopSq) {
                                                    cancelledEarly = true
                                                    waiting = false
                                                }
                                            }
                                        }
                                        cancelledEarly
                                    }
                                    if (cancelled == null) {
                                        val latestInfo = reorderListState.layoutInfo
                                        val currentHit = latestInfo.visibleItemsInfo
                                            .firstOrNull { it.key == "reorder_${hitTrack.id}" }
                                            ?: hitItem
                                        startReorderDrag(hitTrack.id, currentHit, down.position.y)
                                        startedDrag = true
                                    }
                                }

                                if (!startedDrag) return@awaitEachGesture

                                try {
                                    while (true) {
                                        val event = awaitPointerEvent(pass = PointerEventPass.Initial)
                                        val change = event.changes.firstOrNull { it.id == down.id } ?: break
                                        change.consume()
                                        if (!change.pressed) break
                                        updateReorderDrag(hitTrack.id, change.position.y)
                                    }
                                } finally {
                                    endReorderDrag()
                                }
                            }
                        }
                ) {
                    LazyColumn(
                        state = reorderListState,
                        userScrollEnabled = draggingId == null,
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp),
                        verticalArrangement = Arrangement.spacedBy(3.dp)
                    ) {
                        itemsIndexed(
                            items = draft,
                            key = { _, track -> "reorder_${track.id}" },
                            contentType = { _, _ -> "reorder_row" }
                        ) { idx, track ->
                            val isDraggingSlot = draggingId == track.id
                            val shape = segmentedItemShape(idx, draft.size, outer = 18.dp, inner = 5.dp)
                            if (isDraggingSlot) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(58.dp)
                                        .clip(shape)
                                        .background(cs.primary.copy(alpha = 0.08f))
                                        .border(1.dp, cs.primary.copy(alpha = 0.45f), shape)
                                )
                            } else {
                                ReorderTrackRowContent(
                                    idx = idx,
                                    totalCount = draft.size,
                                    track = track,
                                    shape = shape,
                                    isFloating = false,
                                    onMoveUp = {
                                        moveDraftItem(idx, idx - 1)
                                        fireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                    },
                                    onMoveDown = {
                                        moveDraftItem(idx, idx + 1)
                                        fireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                    }
                                )
                            }
                        }
                    }

                    val activeDragId = draggingId
                    val activeDragIdx = if (activeDragId != null) draft.indexOfFirst { it.id == activeDragId } else -1
                    val activeDragTrack = if (activeDragIdx >= 0) draft[activeDragIdx] else null
                    if (activeDragTrack != null) {
                        val overlayShape = RoundedCornerShape(14.dp)
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 12.dp)
                                .graphicsLayer {
                                    translationY = desiredTopInBox
                                    scaleX = 1.02f
                                    scaleY = 1.02f
                                }
                                .shadow(elevation = 10.dp, shape = overlayShape)
                        ) {
                            ReorderTrackRowContent(
                                idx = activeDragIdx,
                                totalCount = draft.size,
                                track = activeDragTrack,
                                shape = overlayShape,
                                isFloating = true,
                                onMoveUp = {},
                                onMoveDown = {}
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ReorderTrackRowContent(
    idx: Int,
    totalCount: Int,
    track: EditableTrack,
    shape: RoundedCornerShape,
    isFloating: Boolean,
    onMoveUp: () -> Unit,
    onMoveDown: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current
    val iconTint = when (track.type) {
        "video" -> sp.videoFg
        "audio" -> sp.audioFg
        else -> sp.subtitleFg
    }
    val iconBg = when (track.type) {
        "video" -> sp.videoBg
        "audio" -> sp.audioBg
        else -> sp.subtitleBg
    }
    val iconVec = when (track.type) {
        "video" -> StudioIcons.Video
        "audio" -> StudioIcons.Audio
        else -> StudioIcons.Subtitles
    }
    val shortCodec = remember(track.codec) {
        val c = track.codec.trim()
        val u = c.uppercase()
        when {
            "HEVC" in u || "H.265" in u -> "HEVC"
            "AVC" in u || "H.264" in u -> "H.264"
            "SUBSTATION" in u -> "SSA"
            "SUBRIP" in u || u == "SRT" -> "SRT"
            "HDMV PGS" in u || "PGS" in u -> "PGS"
            "MPEG-4P2" in u -> "MPEG-4"
            else -> c.substringBefore('/').trim().take(10)
        }
    }
    val flagsText = buildString {
        append(shortCodec)
        append(" · ")
        append(track.language.uppercase())
        if (track.defaultTrack) append(" · DEFAULT")
        else if (track.forcedTrack) append(" · FORCED")
        if (track.isExternal) append(" · EXT")
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(58.dp)
            .alpha(if (isFloating || track.selectedForMux) 1f else 0.58f)
            .clip(shape)
            .background(if (isFloating) cs.surfaceContainerHighest else cs.surfaceContainer)
            .border(
                width = if (isFloating) 1.5.dp else 1.dp,
                color = if (isFloating) cs.primary else cardHairlineColor(),
                shape = shape
            )
            .padding(start = 8.dp, end = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(7.dp)
    ) {
        Box(
            modifier = Modifier
                .width(26.dp)
                .height(26.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(if (isFloating) cs.primaryContainer else cs.surfaceContainerHigh),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "${idx + 1}",
                style = MaterialTheme.typography.labelSmall,
                fontFamily = StudioMonoFont,
                fontWeight = FontWeight.Bold,
                color = if (isFloating) cs.onPrimaryContainer else cs.onSurface
            )
        }
        Box(
            modifier = Modifier
                .size(28.dp)
                .clip(RoundedCornerShape(9.dp))
                .background(iconBg),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = iconVec,
                contentDescription = null,
                tint = iconTint,
                modifier = Modifier.size(15.dp)
            )
        }
        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(1.dp)
        ) {
            Text(
                text = track.name.ifBlank { "${shortCodec} #${track.sourceTrackId}" },
                style = MaterialTheme.typography.labelLarge,
                color = cs.onSurface,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = flagsText,
                style = MaterialTheme.typography.labelSmall,
                fontFamily = StudioMonoFont,
                color = cs.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
        Box(
            modifier = Modifier
                .size(28.dp)
                .clip(CircleShape)
                .background(if (idx > 0) cs.surfaceContainerHigh else Color.Transparent)
                .then(
                    if (!isFloating && idx > 0) Modifier.clickable(onClick = onMoveUp) else Modifier
                ),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = StudioIcons.ArrowUp,
                contentDescription = "Move up",
                tint = if (idx > 0) cs.onSurface else cs.onSurfaceVariant.copy(alpha = 0.28f),
                modifier = Modifier.size(14.dp)
            )
        }
        Box(
            modifier = Modifier
                .size(28.dp)
                .clip(CircleShape)
                .background(if (idx < totalCount - 1) cs.surfaceContainerHigh else Color.Transparent)
                .then(
                    if (!isFloating && idx < totalCount - 1) Modifier.clickable(onClick = onMoveDown) else Modifier
                ),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = StudioIcons.ArrowDown,
                contentDescription = "Move down",
                tint = if (idx < totalCount - 1) cs.onSurface else cs.onSurfaceVariant.copy(alpha = 0.28f),
                modifier = Modifier.size(14.dp)
            )
        }
        Box(
            modifier = Modifier
                .size(width = 34.dp, height = 42.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(if (isFloating) cs.primaryContainer else cs.surfaceContainerHigh),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = StudioIcons.DragHandle,
                contentDescription = "Drag to reorder",
                tint = if (isFloating) cs.onPrimaryContainer else cs.onSurfaceVariant,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}
