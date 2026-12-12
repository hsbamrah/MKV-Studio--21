package com.mkvstudio.android

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.Crossfade
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.mkvstudio.android.data.model.AppAccentPalette
import com.mkvstudio.android.data.model.AppThemeMode
import com.mkvstudio.android.data.model.JobStatus
import com.mkvstudio.android.data.model.MkvTool
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.screens.*
import com.mkvstudio.android.ui.theme.ExpressiveMotion
import com.mkvstudio.android.ui.theme.MkvStudioTheme
import com.mkvstudio.android.ui.theme.StudioMonoFont
import com.mkvstudio.android.viewmodel.MkvStudioUiState
import com.mkvstudio.android.viewmodel.MkvStudioViewModel

enum class StudioDestination(val label: String) {
    MUX("Mux"),
    EXTRACT("Extract"),
    EDIT("Edit"),
    INSPECT("Inspect"),
    JOBS("Jobs")
}

enum class EditSubTab(val label: String) {
    HEADERS("Headers"),
    CHAPTERS("Chapters")
}

private data class ChangelogRelease(
    val version: String,
    val title: String,
    val highlights: List<String>
)

private val APP_CHANGELOG = listOf(
    ChangelogRelease(
        version = "v1.5.1",
        title = "Web Preview Visual Parity — Exact Fonts & Lucide Icons",
        highlights = listOf(
            "Bundled Plus Jakarta Sans, DM Sans & JetBrains Mono fonts offline in APK for crisp typographic hierarchy",
            "Replaced every system icon across all screens with exact 1:1 Lucide 2px stroke vectors",
            "Matched rotated rounded-diamond subtitle badges, M-Stream logo geometry & Amethyst accent palette",
            "Aligned Mux Floating Pill Action Toolbar (vertical icon-over-label + external rotating +) & Welcome capability chips"
        )
    ),
    ChangelogRelease(
        version = "v1.5.0",
        title = "Complete Material 3 Expressive Edition",
        highlights = listOf(
            "Organic M3 Expressive shapes: shape-coded stream icons (Squircle, Clover, Diamond, Cookie) & rotating Welcome SoftBurst halo",
            "Tactile press corner-morphing on checkboxes & toggle pills with a persisted Tactile Haptics toggle in Settings",
            "Floating Pill Action Toolbar on Mux with expandable squircle-to-circle + More menu for Cover & Attachment shortcuts",
            "Interactive Chapter Timeline scrubber with spring callout pill & Inspector real-time search filter bar",
            "Android 16 Tri-Tone palette swatch rings in Settings & SoftBurst completion badges on finished Jobs"
        )
    ),
    ChangelogRelease(
        version = "v1.4.0",
        title = "Material 3 Expressive Foundation",
        highlights = listOf(
            "Expressive spring physics across tabs, accordions, button groups & predictive back",
            "Detached Floating Pill Navigation Bar hovering above gesture bar with auto-IME hide",
            "Expressive SplitButtons on Mux, Headers & Chapters for 1-tap Overwrite vs Save Copy",
            "Connected morphing Button Groups on Track Filters, Edit Tabs & Settings Theme",
            "Animated Wavy Progress indicators on active Jobs & file imports + Shape-Morphing loaders",
            "Android 16 Segmented Card Stacks with 22dp outer / 5dp inner corner geometry",
            "Dynamic Cover-Art radial ambient hero tinting & Visual Container Composition Bar"
        )
    ),
    ChangelogRelease(
        version = "v1.3.0",
        title = "Modern UI Overhaul & ARM64-Only",
        highlights = listOf(
            "New minimal M-Stream logo & scroll-aware Top Bar with Settings sheet",
            "In-app Theme Switcher (System, Dark, OLED Pure Black, Light) & 5 accent palettes",
            "Pinned sticky primary action bars, collapsible accordions & compact Media Summary strip",
            "Rich Welcome Canvas with Recent Files + live Cover Art thumbnail previews",
            "Color-coded track badges, size proportion bars, wrapped micro-chips & quick ISO language chips",
            "ARM64-v8a-only release builds + Changelog & About moved into Settings"
        )
    ),
    ChangelogRelease(
        version = "v1.2.0",
        title = "Overwrite Original MKV",
        highlights = listOf(
            "One-tap Overwrite Original MKV toggle persisted across sessions",
            "Zero-copy atomic swap / SAF write-back with automatic temp cache cleanup",
            "True in-place mkvpropedit updates for headers and chapters"
        )
    ),
    ChangelogRelease(
        version = "v1.1.0",
        title = "Cover Art, Cache Hygiene & Version Info",
        highlights = listOf(
            "Dedicated + Cover picker auto-tagging cover.jpg / cover.png / cover.webp",
            "Remove Input button with instant staging cache pruning",
            "Automatic startup cache cleanup and live MKVToolNix binary version queries"
        )
    ),
    ChangelogRelease(
        version = "v1.0.0",
        title = "Initial Android Release",
        highlights = listOf(
            "Native mkvmerge, mkvextract, mkvpropedit & mkvinfo Android binaries",
            "5-tab Material 3 UI, automatic track size scanner, Append/Join & Chapter import"
        )
    )
)

private fun destinationIcon(dest: StudioDestination): ImageVector = when (dest) {
    StudioDestination.MUX -> StudioIcons.Layers
    StudioDestination.EXTRACT -> StudioIcons.Download
    StudioDestination.EDIT -> StudioIcons.Sliders
    StudioDestination.INSPECT -> StudioIcons.Database
    StudioDestination.JOBS -> StudioIcons.Clock
}

class MainActivity : ComponentActivity() {

    private val studioViewModel: MkvStudioViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        handleIncomingIntent(intent)
        setContent {
            val state by studioViewModel.uiState.collectAsStateWithLifecycle()
            MkvStudioTheme(
                themeMode = state.themeMode,
                accentPalette = state.accentPalette,
                hapticsEnabled = state.hapticsEnabled
            ) {
                MkvStudioRoot(vm = studioViewModel, state = state)
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIncomingIntent(intent)
    }

    private fun handleIncomingIntent(intent: Intent?) {
        val data: Uri = intent?.data ?: return
        if (intent.action == Intent.ACTION_VIEW || intent.action == Intent.ACTION_SEND) {
            studioViewModel.loadPrimaryContainer(data)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun MkvStudioRoot(vm: MkvStudioViewModel, state: MkvStudioUiState) {
    var currentTab by remember { mutableStateOf(StudioDestination.MUX) }
    var editSubTab by remember { mutableStateOf(EditSubTab.HEADERS) }
    var pendingTrackType by remember { mutableStateOf<String?>(null) }
    var pendingExportJobId by remember { mutableStateOf<String?>(null) }
    var pendingExportPath by remember { mutableStateOf<String?>(null) }
    var showSettingsSheet by remember { mutableStateOf(false) }

    val snackbarHostState = remember { SnackbarHostState() }
    val haptic = LocalHapticFeedback.current

    // Preserve scroll position across tab switches for jitter-free navigation
    val muxListState = rememberLazyListState()
    val extractListState = rememberLazyListState()
    val headersListState = rememberLazyListState()
    val chaptersListState = rememberLazyListState()
    val inspectScrollState = rememberScrollState()
    val jobsListState = rememberLazyListState()

    val isScrolled by remember(currentTab, editSubTab) {
        derivedStateOf {
            when (currentTab) {
                StudioDestination.MUX -> muxListState.canScrollBackward
                StudioDestination.EXTRACT -> extractListState.canScrollBackward
                StudioDestination.EDIT -> if (editSubTab == EditSubTab.HEADERS) {
                    headersListState.canScrollBackward
                } else {
                    chaptersListState.canScrollBackward
                }
                StudioDestination.INSPECT -> inspectScrollState.value > 0
                StudioDestination.JOBS -> jobsListState.canScrollBackward
            }
        }
    }

    // Floating auto-dismissing Material 3 Snackbar for status & error updates
    LaunchedEffect(state.statusMessage, state.isLoadingFile) {
        val msg = state.statusMessage
        if (!msg.isNullOrBlank() && !state.isLoadingFile) {
            snackbarHostState.currentSnackbarData?.dismiss()
            snackbarHostState.showSnackbar(
                message = msg,
                duration = SnackbarDuration.Short
            )
            vm.dismissStatus()
        }
    }

    LaunchedEffect(state.errorMessage) {
        val err = state.errorMessage
        if (!err.isNullOrBlank()) {
            snackbarHostState.currentSnackbarData?.dismiss()
            snackbarHostState.showSnackbar(
                message = err,
                actionLabel = "Dismiss",
                duration = SnackbarDuration.Long
            )
            vm.dismissError()
        }
    }

    val openContainerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri -> uri?.let { vm.loadPrimaryContainer(it) } }

    val addTrackLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri ->
        uri?.let { vm.addExternalTrack(it, pendingTrackType) }
        pendingTrackType = null
    }

    val appendContainerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri -> uri?.let { vm.appendContainerFile(it) } }

    val addAttachmentLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri -> uri?.let { vm.addExternalAttachment(it) } }

    val addCoverLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri -> uri?.let { vm.addCoverArt(it) } }

    val importChaptersLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri -> uri?.let { vm.importChaptersFile(it) } }

    val exportFolderLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocumentTree()
    ) { treeUri ->
        val jobId = pendingExportJobId
        val src = pendingExportPath
        if (treeUri != null && jobId != null && src != null) {
            vm.exportOutputToFolder(jobId, src, treeUri)
        }
        pendingExportJobId = null
        pendingExportPath = null
    }

    val estimatedOutputBytes = remember(
        state.tracks,
        state.attachments,
        state.appendedFiles,
        state.fileSizeBytes
    ) {
        vm.estimateMuxOutputBytes(state)
    }

    val cs = MaterialTheme.colorScheme
    val runningJobs = state.jobs.count { it.status == JobStatus.RUNNING }
    val imeVisible = WindowInsets.isImeVisible
    val topBarBg by animateColorAsState(
        targetValue = if (isScrolled) cs.surfaceContainerLow else cs.surface,
        animationSpec = ExpressiveMotion.defaultEffects(),
        label = "TopBarBg"
    )
    val topBarVerticalPad by animateDpAsState(
        targetValue = if (isScrolled) 8.dp else 12.dp,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "TopBarPad"
    )

    Scaffold(
        containerColor = cs.surface,
        snackbarHost = {
            SnackbarHost(
                hostState = snackbarHostState,
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
            ) { data ->
                val isErr = data.visuals.actionLabel == "Dismiss"
                Snackbar(
                    snackbarData = data,
                    shape = RoundedCornerShape(14.dp),
                    containerColor = if (isErr) cs.errorContainer else cs.inverseSurface,
                    contentColor = if (isErr) cs.onErrorContainer else cs.inverseOnSurface,
                    actionColor = if (isErr) cs.onErrorContainer else cs.inversePrimary
                )
            }
        },
        topBar = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(topBarBg)
                    .statusBarsPadding()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = topBarVerticalPad),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    StudioLogoMark(size = 30.dp)
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "MKV Studio",
                            style = MaterialTheme.typography.titleLarge,
                            color = cs.onSurface,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = if (state.activeFilePath != null) state.activeFileName else "Matroska Toolkit · ARM64",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(cs.surfaceContainerHigh)
                                .border(1.dp, cardHairlineColor(), CircleShape)
                                .clickable {
                                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                    vm.refreshAvailableStorage()
                                    showSettingsSheet = true
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = StudioIcons.Settings,
                                contentDescription = "Settings",
                                tint = cs.onSurfaceVariant,
                                modifier = Modifier.size(17.dp)
                            )
                        }
                        Row(
                            modifier = Modifier
                                .clip(PillShape16)
                                .background(cs.secondaryContainer)
                                .clickable {
                                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                    openContainerLauncher.launch(arrayOf("*/*"))
                                }
                                .padding(horizontal = 13.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = StudioIcons.FolderOpen,
                                contentDescription = "Open MKV",
                                tint = cs.onSecondaryContainer,
                                modifier = Modifier.size(15.dp)
                            )
                            Text(
                                text = "Open",
                                style = MaterialTheme.typography.labelMedium,
                                color = cs.onSecondaryContainer,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }

                // Material 3 Expressive Wavy Import Progress + Morphing Loader while staging/probing
                if (state.isLoadingFile) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(start = 14.dp, end = 14.dp, bottom = 10.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            ExpressiveMorphingLoader(
                                size = 20.dp,
                                containerColor = cs.primaryContainer,
                                contentColor = cs.primary
                            )
                            Text(
                                text = state.statusMessage ?: "Opening Matroska container...",
                                style = MaterialTheme.typography.labelMedium,
                                color = cs.primary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                        ExpressiveWavyProgressIndicator(
                            progress = state.loadProgress?.let { it.coerceIn(0, 100) / 100f },
                            color = cs.primary,
                            trackColor = cs.surfaceContainerHigh
                        )
                    }
                }

                if (isScrolled) {
                    HorizontalDivider(color = cardHairlineColor(), thickness = 1.dp)
                }
            }
        },
        bottomBar = {
            if (!imeVisible) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.verticalGradient(
                                colors = listOf(Color.Transparent, cs.surface.copy(alpha = 0.90f))
                            )
                        )
                        .navigationBarsPadding()
                        .padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 10.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .shadow(elevation = 12.dp, shape = RoundedCornerShape(30.dp))
                            .clip(RoundedCornerShape(30.dp))
                            .background(cs.surfaceContainerHigh)
                            .border(1.dp, cardHairlineColor(), RoundedCornerShape(30.dp))
                            .padding(horizontal = 6.dp, vertical = 6.dp),
                        horizontalArrangement = Arrangement.SpaceEvenly,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        StudioDestination.entries.forEach { dest ->
                            val active = currentTab == dest
                            val pillBg by animateColorAsState(
                                targetValue = if (active) cs.secondaryContainer else Color.Transparent,
                                animationSpec = ExpressiveMotion.defaultEffects(),
                                label = "NavPillBg"
                            )
                            val iconTint by animateColorAsState(
                                targetValue = if (active) cs.onSecondaryContainer else cs.onSurfaceVariant,
                                animationSpec = ExpressiveMotion.defaultEffects(),
                                label = "NavIconTint"
                            )
                            val pillWidth by animateDpAsState(
                                targetValue = if (active) 58.dp else 44.dp,
                                animationSpec = ExpressiveMotion.fastSpatial(),
                                label = "NavPillWidth"
                            )
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(22.dp))
                                    .clickable {
                                        if (currentTab != dest) {
                                            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                            currentTab = dest
                                        }
                                    }
                                    .padding(vertical = 3.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(2.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .width(pillWidth)
                                        .height(30.dp)
                                        .clip(CircleShape)
                                        .background(pillBg),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = destinationIcon(dest),
                                        contentDescription = dest.label,
                                        tint = iconTint,
                                        modifier = Modifier.size(18.dp)
                                    )
                                    if (dest == StudioDestination.JOBS && runningJobs > 0) {
                                        Box(
                                            modifier = Modifier
                                                .align(Alignment.TopEnd)
                                                .offset(x = (-8).dp, y = 2.dp)
                                                .size(15.dp)
                                                .clip(CircleShape)
                                                .background(cs.primary),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(
                                                text = runningJobs.toString(),
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = cs.onPrimary
                                            )
                                        }
                                    }
                                }
                                Text(
                                    text = dest.label,
                                    fontSize = 10.sp,
                                    fontWeight = if (active) FontWeight.ExtraBold else FontWeight.Medium,
                                    color = if (active) cs.onSurface else cs.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }
            }
        }
    ) { padding ->
        val bottomNavInset = padding.calculateBottomPadding()
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = padding.calculateTopPadding())
                .imePadding()
        ) {
            AnimatedContent(
                targetState = currentTab,
                transitionSpec = {
                    (fadeIn(ExpressiveMotion.defaultEffects()) +
                        slideInVertically(ExpressiveMotion.fastSpatial()) { it / 32 }) togetherWith
                        fadeOut(ExpressiveMotion.fastEffects())
                },
                label = "ExpressiveTabSwitch"
            ) { tab ->
                when (tab) {
                    StudioDestination.MUX -> MultiplexerScreen(
                        state = state,
                        listState = muxListState,
                        estimatedOutputBytes = estimatedOutputBytes,
                        bottomNavInset = bottomNavInset,
                        onOpenFile = { openContainerLauncher.launch(arrayOf("*/*")) },
                        onOpenRecent = vm::openRecentFile,
                        onRemoveRecent = vm::removeRecentFile,
                        onClearInput = vm::clearLoadedInput,
                        onAddAudio = {
                            pendingTrackType = "audio"
                            addTrackLauncher.launch(arrayOf("*/*"))
                        },
                        onAddSubtitle = {
                            pendingTrackType = "subtitles"
                            addTrackLauncher.launch(arrayOf("*/*"))
                        },
                        onAddMediaFile = {
                            pendingTrackType = null
                            addTrackLauncher.launch(arrayOf("*/*"))
                        },
                        onAppendFile = { appendContainerLauncher.launch(arrayOf("*/*")) },
                        onRemoveAppendedFile = vm::removeAppendedFile,
                        onMoveAppendedFile = vm::moveAppendedFile,
                        onAddAttachment = { addAttachmentLauncher.launch(arrayOf("*/*")) },
                        onAddCover = { addCoverLauncher.launch(arrayOf("image/*")) },
                        onToggleAttachment = vm::toggleAttachment,
                        onRemoveAttachment = vm::removeAttachment,
                        onSegmentTitleChange = vm::updateSegmentTitle,
                        onOutputFileNameChange = vm::updateOutputFileName,
                        onToggleOverwriteOriginal = vm::setOverwriteOriginal,
                        onUpdateTrack = vm::updateTrackById,
                        onRemoveTrack = vm::removeTrackById,
                        onMoveTrack = vm::moveTrackById,
                        onBulkSelectTracks = vm::bulkSetTrackSelection,
                        onKeepDefaultTracks = vm::keepDefaultTracksOnly,
                        onMeasureTrackSize = vm::calculateTrackSize,
                        onUpdateSplit = vm::updateSplitConfig,
                        onRefreshStorage = vm::refreshAvailableStorage,
                        onClearCache = vm::clearTemporaryCache,
                        onStartMux = {
                            if (vm.startMuxJob()) {
                                currentTab = StudioDestination.JOBS
                            }
                        }
                    )
                    StudioDestination.EXTRACT -> ExtractorScreen(
                        state = state,
                        listState = extractListState,
                        bottomNavInset = bottomNavInset,
                        onOpenFile = { openContainerLauncher.launch(arrayOf("*/*")) },
                        onMeasureTrackSize = vm::calculateTrackSize,
                        onExtract = { trackIds, attIds, ch, ogm, tags, cue, ts ->
                            vm.startExtractJob(trackIds, attIds, ch, ogm, tags, cue, ts)
                            currentTab = StudioDestination.JOBS
                        }
                    )
                    StudioDestination.EDIT -> Column(modifier = Modifier.fillMaxSize()) {
                        ExpressiveConnectedButtonGroup(
                            items = listOf(
                                "Headers",
                                if (state.chapters.isNotEmpty()) "Chapters (${state.chapters.size})" else "Chapters"
                            ),
                            icons = listOf(StudioIcons.Sliders, StudioIcons.Bookmark),
                            selectedIndex = if (editSubTab == EditSubTab.HEADERS) 0 else 1,
                            onSelect = { idx ->
                                editSubTab = if (idx == 0) EditSubTab.HEADERS else EditSubTab.CHAPTERS
                            },
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                        )

                        Crossfade(
                            targetState = editSubTab,
                            animationSpec = ExpressiveMotion.defaultEffects(),
                            modifier = Modifier.weight(1f),
                            label = "EditSubCrossfade"
                        ) { sub ->
                            if (sub == EditSubTab.HEADERS) {
                                HeaderEditorScreen(
                                    state = state,
                                    listState = headersListState,
                                    bottomNavInset = bottomNavInset,
                                    onOpenFile = { openContainerLauncher.launch(arrayOf("*/*")) },
                                    onTitleChange = vm::updateSegmentTitle,
                                    onDateChange = vm::updateDateUtc,
                                    onToggleOverwriteOriginal = vm::setOverwriteOriginal,
                                    onUpdateTrack = vm::updateTrackById,
                                    onToggleDeleteAttachment = vm::toggleDeleteAttachmentOnPropEdit,
                                    onToggleRemoveChapters = vm::toggleRemoveChaptersOnPropEdit,
                                    onToggleRemoveTags = vm::toggleRemoveTagsOnPropEdit,
                                    onApplyInPlace = {
                                        vm.applyHeaderEditsInPlace()
                                        currentTab = StudioDestination.JOBS
                                    }
                                )
                            } else {
                                ChapterEditorScreen(
                                    state = state,
                                    listState = chaptersListState,
                                    bottomNavInset = bottomNavInset,
                                    onOpenFile = { openContainerLauncher.launch(arrayOf("*/*")) },
                                    onAddChapter = vm::addChapter,
                                    onImportChapters = { importChaptersLauncher.launch(arrayOf("*/*")) },
                                    onRemoveChapter = vm::removeChapter,
                                    onToggleOverwriteOriginal = vm::setOverwriteOriginal,
                                    onWriteChapters = {
                                        vm.applyChaptersOnly()
                                        currentTab = StudioDestination.JOBS
                                    }
                                )
                            }
                        }
                    }
                    StudioDestination.INSPECT -> InspectorScreen(
                        state = state,
                        scrollState = inspectScrollState,
                        bottomNavInset = bottomNavInset,
                        onOpenFile = { openContainerLauncher.launch(arrayOf("*/*")) }
                    )
                    StudioDestination.JOBS -> JobQueueScreen(
                        state = state,
                        listState = jobsListState,
                        bottomNavInset = bottomNavInset,
                        onCancel = vm::cancelJob,
                        onClearFinished = vm::clearFinishedJobs,
                        onSaveToFolder = { jobId, path ->
                            pendingExportJobId = jobId
                            pendingExportPath = path
                            exportFolderLauncher.launch(null)
                        }
                    )
                }
            }
        }
    }

    // Settings Bottom Sheet (Appearance + Storage + Changelog + About & Native Engines)
    if (showSettingsSheet) {
        SettingsBottomSheet(
            state = state,
            onDismiss = { showSettingsSheet = false },
            onSelectTheme = vm::setThemeMode,
            onSelectAccent = vm::setAccentPalette,
            onToggleOverwrite = vm::setOverwriteOriginal,
            onToggleHaptics = vm::setHapticsEnabled,
            onClearCache = vm::clearTemporaryCache
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SettingsBottomSheet(
    state: MkvStudioUiState,
    onDismiss: () -> Unit,
    onSelectTheme: (AppThemeMode) -> Unit,
    onSelectAccent: (AppAccentPalette) -> Unit,
    onToggleOverwrite: (Boolean) -> Unit,
    onToggleHaptics: (Boolean) -> Unit,
    onClearCache: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val fireHaptic = rememberExpressiveHaptic()
    var changelogExpanded by remember { mutableStateOf(false) }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = cs.surfaceContainerLow,
        shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 18.dp, vertical = 4.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "Settings",
                    style = MaterialTheme.typography.headlineMedium,
                    color = cs.onSurface
                )
                IconButton(onClick = onDismiss, modifier = Modifier.size(32.dp)) {
                    Icon(
                        imageVector = StudioIcons.Close,
                        contentDescription = "Close Settings",
                        tint = cs.onSurfaceVariant,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }

            // 1. Appearance (Theme Mode + Android 16 Tri-Tone Accent Swatches)
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CardShape20)
                    .background(cs.surfaceContainer)
                    .border(1.dp, cardHairlineColor(), CardShape20)
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text(
                    text = "Appearance",
                    style = MaterialTheme.typography.titleMedium,
                    color = cs.onSurface
                )

                ExpressiveConnectedButtonGroup(
                    items = AppThemeMode.entries.map { it.label },
                    selectedIndex = AppThemeMode.entries.indexOf(state.themeMode).coerceAtLeast(0),
                    onSelect = { idx -> onSelectTheme(AppThemeMode.entries[idx]) }
                )

                Text(
                    text = "Accent Palette",
                    style = MaterialTheme.typography.bodySmall,
                    color = cs.onSurfaceVariant
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    val accents = AppAccentPalette.entries.filter {
                        it != AppAccentPalette.DYNAMIC || Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                    }
                    accents.forEach { palette ->
                        val selected = state.accentPalette == palette
                        val (pCol, sCol, tCol) = when (palette) {
                            AppAccentPalette.DYNAMIC -> Triple(cs.primary, cs.secondaryContainer, cs.tertiary)
                            AppAccentPalette.COBALT -> Triple(Color(0xFF60A5FA), Color(0xFF1E3A5F), Color(0xFFA5B4FC))
                            AppAccentPalette.EMERALD -> Triple(Color(0xFF34D399), Color(0xFF123B2B), Color(0xFF5EEAD4))
                            AppAccentPalette.CRIMSON -> Triple(Color(0xFFFB7185), Color(0xFF4C1D2A), Color(0xFFFDBA74))
                            AppAccentPalette.AMETHYST -> Triple(Color(0xFFC084FC), Color(0xFF3B1E54), Color(0xFFF0ABFC))
                        }
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(16.dp))
                                .background(if (selected) cs.surfaceContainerHigh else cs.surfaceContainerLow)
                                .border(
                                    width = if (selected) 1.5.dp else 1.dp,
                                    color = if (selected) pCol else cardHairlineColor(),
                                    shape = RoundedCornerShape(16.dp)
                                )
                                .clickable {
                                    fireHaptic()
                                    onSelectAccent(palette)
                                }
                                .padding(vertical = 9.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                ExpressiveTriToneSwatch(
                                    primary = pCol,
                                    secondary = sCol,
                                    tertiary = tCol,
                                    selected = selected,
                                    size = 28.dp
                                )
                                if (selected) {
                                    Box(
                                        modifier = Modifier
                                            .size(14.dp)
                                            .clip(CircleShape)
                                            .background(Color(0xFF0A0D13).copy(alpha = 0.72f)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = StudioIcons.Check,
                                            contentDescription = null,
                                            tint = Color.White,
                                            modifier = Modifier.size(10.dp)
                                        )
                                    }
                                }
                            }
                            Text(
                                text = palette.label,
                                style = MaterialTheme.typography.labelSmall,
                                color = if (selected) cs.onSurface else cs.onSurfaceVariant,
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                maxLines = 1
                            )
                        }
                    }
                }
            }

            // 2. Storage, Haptics & Defaults
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CardShape20)
                    .background(cs.surfaceContainer)
                    .border(1.dp, cardHairlineColor(), CardShape20)
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    text = "Storage & Interaction",
                    style = MaterialTheme.typography.titleMedium,
                    color = cs.onSurface
                )
                OverwriteOriginalRow(
                    checked = state.overwriteOriginal,
                    enabled = true,
                    subtitle = "Default to replacing the source MKV in-place to save storage.",
                    onCheckedChange = onToggleOverwrite
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(cs.surfaceContainerLow)
                        .border(1.dp, cardHairlineColor(), RoundedCornerShape(14.dp))
                        .clickable {
                            fireHaptic()
                            onToggleHaptics(!state.hapticsEnabled)
                        }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Tactile Haptics",
                            style = MaterialTheme.typography.labelLarge,
                            color = cs.onSurface
                        )
                        Text(
                            text = "Crisp haptic feedback on toggles, filters & track reordering.",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant
                        )
                    }
                    Switch(
                        checked = state.hapticsEnabled,
                        onCheckedChange = onToggleHaptics,
                        colors = SwitchDefaults.colors(
                            checkedThumbColor = cs.onPrimary,
                            checkedTrackColor = cs.primary
                        )
                    )
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(cs.surfaceContainerLow)
                        .border(1.dp, cardHairlineColor(), RoundedCornerShape(14.dp))
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Temporary Staging Cache",
                            style = MaterialTheme.typography.labelLarge,
                            color = cs.onSurface
                        )
                        Text(
                            text = if (state.cacheUsageBytes > 0L) {
                                "${formatBytes(state.cacheUsageBytes)} reclaimable · ${formatBytes(state.availableStorageBytes)} free"
                            } else {
                                "Clean · ${formatBytes(state.availableStorageBytes)} free"
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant
                        )
                    }
                    Box(
                        modifier = Modifier
                            .clip(PillShape12)
                            .background(if (state.cacheUsageBytes > 0L) cs.secondaryContainer else cs.surfaceContainerHigh)
                            .clickable(enabled = state.cacheUsageBytes > 0L) {
                                fireHaptic()
                                onClearCache()
                            }
                            .padding(horizontal = 12.dp, vertical = 7.dp)
                    ) {
                        Text(
                            text = "Clear Cache",
                            style = MaterialTheme.typography.labelMedium,
                            color = if (state.cacheUsageBytes > 0L) cs.onSecondaryContainer else cs.onSurfaceVariant
                        )
                    }
                }
            }

            // 3. Changelog
            StudioAccordionCard(
                title = "Changelog",
                badge = "v${BuildConfig.VERSION_NAME}",
                icon = StudioIcons.History,
                expanded = changelogExpanded,
                onToggle = { changelogExpanded = !changelogExpanded },
                badgeHighlighted = true
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                    APP_CHANGELOG.forEachIndexed { idx, release ->
                        val shape = segmentedItemShape(idx, APP_CHANGELOG.size, outer = 16.dp, inner = 4.dp)
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(shape)
                                .background(cs.surfaceContainerLow)
                                .border(1.dp, cardHairlineColor(), shape)
                                .padding(11.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                MicroChip(
                                    label = release.version,
                                    emphasized = release.version == APP_CHANGELOG.first().version,
                                    monospace = true
                                )
                                Text(
                                    text = release.title,
                                    style = MaterialTheme.typography.labelLarge,
                                    color = cs.onSurface
                                )
                            }
                            release.highlights.forEach { item ->
                                Text(
                                    text = "• $item",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = cs.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }

            // 4. About & MKVToolNix Native Engines
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CardShape20)
                    .background(cs.surfaceContainer)
                    .border(1.dp, cardHairlineColor(), CardShape20)
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    StudioLogoMark(size = 42.dp)
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "MKV Studio",
                            style = MaterialTheme.typography.titleLarge,
                            color = cs.onSurface
                        )
                        Text(
                            text = "v${BuildConfig.VERSION_NAME} (Build ${BuildConfig.VERSION_CODE})",
                            style = MaterialTheme.typography.bodySmall,
                            fontFamily = StudioMonoFont,
                            color = cs.primary
                        )
                    }
                    MicroChip(label = "arm64-v8a", emphasized = true, monospace = true)
                }

                HorizontalDivider(color = cardHairlineColor(), thickness = 1.dp)

                Text(
                    text = "MKVToolNix Native Engines",
                    style = MaterialTheme.typography.labelLarge,
                    color = cs.onSurface
                )

                Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                    val tools = MkvTool.entries
                    tools.forEachIndexed { idx, tool ->
                        val available = state.binaryStatus[tool] == true
                        val ver = state.toolVersions[tool]
                            ?: if (available) "Bundled (detecting...)" else "Missing native binary"
                        val shape = segmentedItemShape(idx, tools.size, outer = 16.dp, inner = 4.dp)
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
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = tool.displayName,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontFamily = StudioMonoFont,
                                    color = cs.onSurface
                                )
                                Text(
                                    text = ver,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = if (available) cs.onSurfaceVariant else cs.error,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            MicroChip(
                                label = if (available) "READY" else "MISSING",
                                emphasized = available,
                                tintBg = if (available) null else cs.errorContainer,
                                tintFg = if (available) null else cs.onErrorContainer,
                                monospace = true
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(10.dp))
        }
    }
}
