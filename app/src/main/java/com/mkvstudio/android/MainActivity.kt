package com.mkvstudio.android

import android.Manifest
import android.app.Activity
import android.content.ClipDescription
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.PredictiveBackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.Crossfade
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.draganddrop.dragAndDropTarget
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.material3.windowsizeclass.ExperimentalMaterial3WindowSizeClassApi
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.material3.windowsizeclass.calculateWindowSizeClass
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draganddrop.DragAndDropEvent
import androidx.compose.ui.draganddrop.DragAndDropTarget
import androidx.compose.ui.draganddrop.mimeTypes
import androidx.compose.ui.draganddrop.toAndroidDragEvent
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.mkvstudio.android.data.model.AdvancedMkvSettings
import com.mkvstudio.android.data.model.AppAccentPalette
import com.mkvstudio.android.data.model.AppContrastLevel
import com.mkvstudio.android.data.model.AppThemeMode
import com.mkvstudio.android.data.model.JobStatus
import com.mkvstudio.android.data.model.MkvTool
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.screens.*
import com.mkvstudio.android.ui.theme.ExpressiveMotion
import com.mkvstudio.android.ui.theme.LocalStreamPalette
import com.mkvstudio.android.ui.theme.MkvStudioTheme
import com.mkvstudio.android.ui.theme.StudioMonoFont
import com.mkvstudio.android.viewmodel.MkvStudioUiState
import com.mkvstudio.android.viewmodel.MkvStudioViewModel
import java.util.Locale
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay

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
        version = "v1.7.0",
        title = "Android 17 (API 37) & Material 3 Expressive 1.5 Edition",
        highlights = listOf(
            "Upgraded build stack to Android 17 (compileSdk 37 / targetSdk 37), AGP 9.1.1, Gradle 9.3.1, Kotlin 2.2.10 & Compose Material 3 1.5.0",
            "Official MaterialExpressiveTheme (MotionScheme.expressive), MediumFlexibleTopAppBar, HorizontalFloatingToolbar, LinearWavyProgressIndicator, ContainedLoadingIndicator & MaterialShapes polygons",
            "Android 16/17 Live Updates promoted progress notifications (NotificationCompat.ProgressStyle) for active mux/extract/patch jobs",
            "Full Predictive Back gesture choreography, System Photo Picker for Cover Art & Multi-Window Drag-and-Drop MKV/track input",
            "Adaptive WindowSizeClass layouts: Phone Floating Pill Dock, Foldable/Landscape NavigationRail & Tablet Two-Pane Master-Detail",
            "Dynamic Contrast levels (System, Standard, Medium, High), Android 17 semantic haptics, pill-to-squircle morphing CTA & checkmark-morphing switches",
            "16 KB ELF page-size & zero-TEXTREL native binary compliance checks for Android 15-17 devices"
        )
    ),
    ChangelogRelease(
        version = "v1.6.0",
        title = "Zero-Copy In-Place Suite, Direct Storage & Pro Settings",
        highlights = listOf(
            "Full in-place mkvpropedit suite: add/replace/rename/delete Cover Art & Attachments, Track Statistics Tags, Video Crop/Geometry/HDR10, Global XML Tags, Segment Linking UIDs, and Matroska v4 Flags + BCP 47",
            "Direct Storage Access (All Files) in Settings enables true zero-copy in-place patching with zero full-file rewrite",
            "Interactive Cancel action & completion alerts in Android notifications + Low-Battery Queue Guard",
            "Toggleable Advanced MKVToolNix Settings: Lossless Trim Parts, Audio Core Strip/AAC SBR, Video HDR10/FPS, v4 Flags, Sub Charset/WebM/Tag Sanitizer, CLI Preview & Health Audit",
            "Removed routine pop-up toasts and integrated error & low-battery alerts cleanly inside the top UI banner"
        )
    ),
    ChangelogRelease(
        version = "v1.5.2",
        title = "Structured Inspector, Compact Controls & Full MD3E Parity",
        highlights = listOf(
            "Replaced raw JSON dump with Structured Container Inspection (Container, Streams, Attachments & Chapters) + live search",
            "Replaced oversized red remove-input circle with a sleek compact 24dp close button",
            "Removed extra chevron dropdown arrow from the floating primary action button above the navigation bar",
            "Completed Material 3 Expressive APK parity: crisp overlay action docks, spring press-scale feedback, primaryContainer connected pills, unobscured Tri-Tone swatches & 28dp drag handles"
        )
    ),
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

    @OptIn(ExperimentalMaterial3WindowSizeClassApi::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        handleIncomingIntent(intent)
        setContent {
            val state by studioViewModel.uiState.collectAsStateWithLifecycle()
            val windowSizeClass = calculateWindowSizeClass(this)
            MkvStudioTheme(
                themeMode = state.themeMode,
                accentPalette = state.accentPalette,
                contrastLevel = state.contrastLevel,
                hapticsEnabled = state.hapticsEnabled
            ) {
                MkvStudioRoot(
                    vm = studioViewModel,
                    state = state,
                    windowWidthSizeClass = windowSizeClass.widthSizeClass
                )
            }
        }
    }

    override fun onResume() {
        super.onResume()
        studioViewModel.refreshAllFilesAccess()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIncomingIntent(intent)
    }

    private fun handleIncomingIntent(intent: Intent?) {
        if (intent == null) return
        val data: Uri? = when (intent.action) {
            Intent.ACTION_VIEW -> intent.data
            Intent.ACTION_SEND -> {
                intent.data ?: if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    intent.getParcelableExtra(Intent.EXTRA_STREAM)
                }
            }
            else -> null
        }
        if (data != null) {
            studioViewModel.loadPrimaryContainer(data)
        }
    }
}

@OptIn(
    ExperimentalMaterial3Api::class,
    ExperimentalMaterial3ExpressiveApi::class,
    ExperimentalLayoutApi::class,
    ExperimentalFoundationApi::class
)
@Composable
fun MkvStudioRoot(
    vm: MkvStudioViewModel,
    state: MkvStudioUiState,
    windowWidthSizeClass: WindowWidthSizeClass = WindowWidthSizeClass.Compact
) {
    val context = LocalContext.current
    val activity = context as? Activity
    val fireHaptic = rememberStudioHaptic()
    var currentTab by remember { mutableStateOf(StudioDestination.MUX) }
    var editSubTab by remember { mutableStateOf(EditSubTab.HEADERS) }
    var pendingTrackType by remember { mutableStateOf<String?>(null) }
    var pendingExportJobId by remember { mutableStateOf<String?>(null) }
    var pendingExportPath by remember { mutableStateOf<String?>(null) }
    var pendingReplaceAttachmentId by remember { mutableStateOf<Int?>(null) }
    var showSettingsSheet by remember { mutableStateOf(false) }
    var showAllFilesPermissionDialog by remember { mutableStateOf(false) }
    var predictiveBackProgress by remember { mutableFloatStateOf(0f) }
    var isDragTargetActive by remember { mutableStateOf(false) }

    // Android 17 Predictive Back Gesture Choreography:
    // Edit -> Chapters swipes smoothly back to Headers; secondary tabs swipe smoothly back to Mux.
    val canPredictiveBackToHeaders = currentTab == StudioDestination.EDIT && editSubTab == EditSubTab.CHAPTERS
    val canPredictiveBackToMux = currentTab != StudioDestination.MUX && !canPredictiveBackToHeaders

    PredictiveBackHandler(enabled = canPredictiveBackToHeaders || canPredictiveBackToMux) { progressFlow ->
        try {
            progressFlow.collect { backEvent ->
                predictiveBackProgress = backEvent.progress.coerceIn(0f, 1f)
            }
            fireHaptic(StudioHaptic.GESTURE_THRESHOLD_ACTIVATE)
            if (canPredictiveBackToHeaders) {
                editSubTab = EditSubTab.HEADERS
            } else {
                currentTab = StudioDestination.MUX
            }
            predictiveBackProgress = 0f
        } catch (_: CancellationException) {
            predictiveBackProgress = 0f
        }
    }

    val openAllFilesAccessSettings = remember(context) {
        {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                runCatching {
                    context.startActivity(
                        Intent(
                            Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                            Uri.parse("package:${context.packageName}")
                        )
                    )
                }.onFailure {
                    runCatching {
                        context.startActivity(Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION))
                    }
                }
            }
        }
    }

    // First-run permission onboarding: request Notifications (API 33+) and All Files Access (API 30+)
    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && !state.hasAllFilesAccess) {
            showAllFilesPermissionDialog = true
        } else {
            vm.markInitialPermissionsPrompted()
        }
    }

    LaunchedEffect(state.initialPermissionsPrompted) {
        if (!state.initialPermissionsPrompted) {
            delay(450L)
            val needsNotifications = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
            val needsAllFiles = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && !state.hasAllFilesAccess
            when {
                needsNotifications -> notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                needsAllFiles -> showAllFilesPermissionDialog = true
                else -> vm.markInitialPermissionsPrompted()
            }
        }
    }

    // Preserve scroll position across tab switches for jitter-free navigation
    val muxListState = rememberLazyListState()
    val extractListState = rememberLazyListState()
    val headersListState = rememberLazyListState()
    val chaptersListState = rememberLazyListState()
    val inspectScrollState = rememberScrollState()
    val detailInspectScrollState = rememberScrollState()
    val jobsListState = rememberLazyListState()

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

    // Android System Photo Picker for Cover Art (privacy-preserving, zero storage permission)
    val addCoverLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri -> uri?.let { vm.addCoverArt(it) } }

    val addPropEditCoverLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri -> uri?.let { vm.addPropEditCoverArt(it) } }

    val addPropEditAttachmentLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri -> uri?.let { vm.addPropEditAttachment(it) } }

    val replacePropEditAttachmentLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri ->
        val tid = pendingReplaceAttachmentId
        if (uri != null && tid != null) {
            vm.replacePropEditAttachment(tid, uri)
        }
        pendingReplaceAttachmentId = null
    }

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

    // Multi-Window Drag-and-Drop MKV / Track / Cover Art Target (Android 17 Desktop & Split-Screen)
    val activeFileLoaded by rememberUpdatedState(state.activeFilePath != null)
    val dragAndDropTarget = remember(activity) {
        object : DragAndDropTarget {
            override fun onEntered(event: DragAndDropEvent) {
                isDragTargetActive = true
            }

            override fun onExited(event: DragAndDropEvent) {
                isDragTargetActive = false
            }

            override fun onEnded(event: DragAndDropEvent) {
                isDragTargetActive = false
            }

            override fun onDrop(event: DragAndDropEvent): Boolean {
                isDragTargetActive = false
                val androidEvent = event.toAndroidDragEvent()
                val clipData = androidEvent.clipData ?: return false
                if (clipData.itemCount <= 0) return false
                val uri = clipData.getItemAt(0)?.uri ?: return false
                runCatching { activity?.requestDragAndDropPermissions(androidEvent) }
                val mime = context.contentResolver.getType(uri)?.lowercase(Locale.US).orEmpty()
                val pathLower = uri.toString().lowercase(Locale.US)
                fireHaptic(StudioHaptic.CONFIRM)
                when {
                    activeFileLoaded && (mime.startsWith("image/") ||
                        pathLower.endsWith(".jpg") || pathLower.endsWith(".jpeg") ||
                        pathLower.endsWith(".png") || pathLower.endsWith(".webp")) -> {
                        vm.addCoverArt(uri)
                    }
                    activeFileLoaded && (mime.startsWith("audio/") ||
                        mime.startsWith("text/") ||
                        pathLower.endsWith(".srt") || pathLower.endsWith(".ass") ||
                        pathLower.endsWith(".ssa") || pathLower.endsWith(".vtt") ||
                        pathLower.endsWith(".sup") || pathLower.endsWith(".aac") ||
                        pathLower.endsWith(".ac3") || pathLower.endsWith(".flac") ||
                        pathLower.endsWith(".opus") || pathLower.endsWith(".dts")) -> {
                        vm.addExternalTrack(uri, null)
                    }
                    else -> {
                        vm.loadPrimaryContainer(uri)
                    }
                }
                return true
            }
        }
    }

    val cs = MaterialTheme.colorScheme
    val runningJobs = state.jobs.count { it.status == JobStatus.RUNNING }
    val imeVisible = WindowInsets.isImeVisible
    val useNavigationRail = windowWidthSizeClass != WindowWidthSizeClass.Compact
    val showTabletInspectorPane = windowWidthSizeClass == WindowWidthSizeClass.Expanded &&
        state.activeFilePath != null &&
        currentTab != StudioDestination.INSPECT

    Box(
        modifier = Modifier
            .fillMaxSize()
            .dragAndDropTarget(
                shouldStartDragAndDrop = { event ->
                    val mimes = event.mimeTypes()
                    mimes.isEmpty() || mimes.any { m ->
                        m.startsWith("video/") ||
                            m.startsWith("audio/") ||
                            m.startsWith("image/") ||
                            m.startsWith("text/") ||
                            m == "application/x-matroska" ||
                            m == "application/octet-stream" ||
                            m == ClipDescription.MIMETYPE_TEXT_URILIST ||
                            m == "*/*"
                    }
                },
                target = dragAndDropTarget
            )
    ) {
        Scaffold(
            modifier = Modifier.fillMaxSize(),
            containerColor = cs.surface,
            topBar = {
                // Isolate scroll observation inside topBar scope so scrolling NEVER recomposes Scaffold body!
                val isScrolledDown by remember(currentTab, editSubTab) {
                    derivedStateOf {
                        when (currentTab) {
                            StudioDestination.MUX -> muxListState.firstVisibleItemIndex > 0 || muxListState.firstVisibleItemScrollOffset > 28
                            StudioDestination.EXTRACT -> extractListState.firstVisibleItemIndex > 0 || extractListState.firstVisibleItemScrollOffset > 28
                            StudioDestination.EDIT -> if (editSubTab == EditSubTab.HEADERS) {
                                headersListState.firstVisibleItemIndex > 0 || headersListState.firstVisibleItemScrollOffset > 28
                            } else {
                                chaptersListState.firstVisibleItemIndex > 0 || chaptersListState.firstVisibleItemScrollOffset > 28
                            }
                            StudioDestination.INSPECT -> inspectScrollState.value > 28
                            StudioDestination.JOBS -> jobsListState.firstVisibleItemIndex > 0 || jobsListState.firstVisibleItemScrollOffset > 28
                        }
                    }
                }
                Column(modifier = Modifier.fillMaxWidth()) {
                    // Fully pinned TopAppBar: BOTH "MKV Studio" AND the MKV title stay pinned at all scroll positions
                    // (zero height shift when scrolling all the way up = zero Scaffold relayout jitter).
                    TopAppBar(
                        title = {
                            Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                                Text(
                                    text = "MKV Studio",
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                val mkvMergeVerRaw = state.toolVersions[MkvTool.MKVMERGE]
                                val mkvToolNixLabel = remember(mkvMergeVerRaw) {
                                    val raw = mkvMergeVerRaw.orEmpty().trim()
                                    val verMatch = Regex("""(?i)(?:^|\s|v)(\d+(?:\.\d+)+)""").find(raw)?.groupValues?.getOrNull(1)
                                    val cleanFallback = "104.0"
                                    when {
                                        verMatch != null -> "MKVToolNix v$verMatch"
                                        raw.equals("Not installed", ignoreCase = true) -> "MKVToolNix · Not installed"
                                        else -> "MKVToolNix v$cleanFallback"
                                    }
                                }
                                Text(
                                    text = if (state.activeFilePath != null) {
                                        state.activeFileName
                                    } else {
                                        mkvToolNixLabel
                                    },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = cs.onSurfaceVariant,
                                    maxLines = if (state.activeFilePath != null) 2 else 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        },
                        navigationIcon = {
                            Box(modifier = Modifier.padding(start = 12.dp, end = 6.dp)) {
                                StudioLogoMark(size = 30.dp)
                            }
                        },
                        actions = {
                            Row(
                                modifier = Modifier.padding(end = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(CircleShape)
                                        .background(cs.surfaceContainerHigh)
                                        .border(1.dp, cardHairlineColor(), CircleShape)
                                        .expressivePressClickable(pressedScale = 0.92f) {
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
                                if (state.activeFilePath != null) {
                                    Row(
                                        modifier = Modifier
                                            .clip(CircleShape)
                                            .background(cs.secondaryContainer)
                                            .expressivePressClickable(pressedScale = 0.94f) {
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
                        },
                        colors = TopAppBarDefaults.topAppBarColors(
                            containerColor = if (isScrolledDown) cs.surfaceContainerLow else cs.surface,
                            titleContentColor = cs.onSurface
                        )
                    )

                    // Material 3 Expressive 1.5 Wavy Import Progress + ContainedLoadingIndicator
                    if (state.isLoadingFile) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(cs.surface)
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

                    // Integrated Inline Error & Low-Battery Alert Banners (zero pop-up toasts!)
                    AnimatedVisibility(
                        visible = !state.errorMessage.isNullOrBlank(),
                        enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(tween(140)),
                        exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(tween(110))
                    ) {
                        state.errorMessage?.let { errText ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(cs.surface)
                                    .padding(start = 14.dp, end = 14.dp, bottom = 8.dp)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(cs.errorContainer)
                                    .border(1.dp, cs.error.copy(alpha = 0.28f), RoundedCornerShape(16.dp))
                                    .padding(horizontal = 12.dp, vertical = 9.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(
                                    imageVector = StudioIcons.Warning,
                                    contentDescription = "Error",
                                    tint = cs.onErrorContainer,
                                    modifier = Modifier.size(16.dp)
                                )
                                Text(
                                    text = errText,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = cs.onErrorContainer,
                                    modifier = Modifier.weight(1f)
                                )
                                Box(
                                    modifier = Modifier
                                        .size(24.dp)
                                        .clip(CircleShape)
                                        .background(cs.error.copy(alpha = 0.16f))
                                        .expressivePressClickable(pressedScale = 0.88f) { vm.dismissError() },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = StudioIcons.Close,
                                        contentDescription = "Dismiss error",
                                        tint = cs.onErrorContainer,
                                        modifier = Modifier.size(13.dp)
                                    )
                                }
                            }
                        }
                    }

                    AnimatedVisibility(
                        visible = !state.lowBatteryWarning.isNullOrBlank(),
                        enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(tween(140)),
                        exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(tween(110))
                    ) {
                        state.lowBatteryWarning?.let { warnText ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(cs.surface)
                                    .padding(start = 14.dp, end = 14.dp, bottom = 8.dp)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(cs.tertiaryContainer)
                                    .border(1.dp, cs.tertiary.copy(alpha = 0.3f), RoundedCornerShape(16.dp))
                                    .padding(horizontal = 12.dp, vertical = 9.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(
                                    imageVector = StudioIcons.Warning,
                                    contentDescription = "Low Battery",
                                    tint = cs.onTertiaryContainer,
                                    modifier = Modifier.size(16.dp)
                                )
                                Text(
                                    text = warnText,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = cs.onTertiaryContainer,
                                    modifier = Modifier.weight(1f)
                                )
                                Box(
                                    modifier = Modifier
                                        .clip(CircleShape)
                                        .background(cs.tertiary)
                                        .expressivePressClickable(pressedScale = 0.92f) {
                                            vm.bypassLowBatteryAndRun()
                                            currentTab = StudioDestination.JOBS
                                        }
                                        .padding(horizontal = 10.dp, vertical = 5.dp)
                                ) {
                                    Text(
                                        text = "Run Anyway",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = cs.onTertiary
                                    )
                                }
                                Box(
                                    modifier = Modifier
                                        .size(24.dp)
                                        .clip(CircleShape)
                                        .background(cs.onTertiaryContainer.copy(alpha = 0.12f))
                                        .expressivePressClickable(pressedScale = 0.88f) { vm.dismissLowBatteryWarning() },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = StudioIcons.Close,
                                        contentDescription = "Dismiss",
                                        tint = cs.onTertiaryContainer,
                                        modifier = Modifier.size(13.dp)
                                    )
                                }
                            }
                        }
                    }

                    if (isScrolledDown) {
                        HorizontalDivider(color = cardHairlineColor(), thickness = 1.dp)
                    }
                }
            },
            bottomBar = {
                if (!useNavigationRail && !imeVisible) {
                    // Compact Phone: GPU-accelerated Detached Floating Pill Navigation Dock (zero layout thrash on fast taps)
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .navigationBarsPadding()
                            .padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 10.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .shadow(elevation = 3.dp, shape = CircleShape)
                                .clip(CircleShape)
                                .background(cs.surfaceContainer)
                                .border(1.dp, cardHairlineColor(), CircleShape)
                                .padding(horizontal = 6.dp, vertical = 6.dp),
                            horizontalArrangement = Arrangement.SpaceEvenly,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            StudioDestination.entries.forEach { dest ->
                                val active = currentTab == dest
                                val indicatorProgress by animateFloatAsState(
                                    targetValue = if (active) 1f else 0f,
                                    animationSpec = spring(dampingRatio = 0.86f, stiffness = 680f),
                                    label = "NavIndicator"
                                )
                                val iconScale by animateFloatAsState(
                                    targetValue = if (active) 1.06f else 0.96f,
                                    animationSpec = spring(dampingRatio = 0.86f, stiffness = 680f),
                                    label = "NavIconScale"
                                )
                                val iconTint by animateColorAsState(
                                    targetValue = if (active) cs.onPrimaryContainer else cs.onSurfaceVariant,
                                    animationSpec = tween(150),
                                    label = "NavIconTint"
                                )
                                val labelColor by animateColorAsState(
                                    targetValue = if (active) cs.onSurface else cs.onSurfaceVariant,
                                    animationSpec = tween(150),
                                    label = "NavLabelColor"
                                )
                                Column(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(22.dp))
                                        .expressivePressClickable(pressedScale = 0.94f) {
                                            if (currentTab != dest) {
                                                fireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                                currentTab = dest
                                            }
                                        }
                                        .padding(vertical = 3.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(2.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .width(56.dp)
                                            .height(30.dp),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxSize()
                                                .graphicsLayer {
                                                    scaleX = 0.60f + (0.40f * indicatorProgress)
                                                    alpha = indicatorProgress
                                                    shape = CircleShape
                                                    clip = true
                                                }
                                                .background(cs.primaryContainer)
                                        )
                                        Icon(
                                            imageVector = destinationIcon(dest),
                                            contentDescription = dest.label,
                                            tint = iconTint,
                                            modifier = Modifier
                                                .size(18.dp)
                                                .graphicsLayer {
                                                    scaleX = iconScale
                                                    scaleY = iconScale
                                                }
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
                                        color = labelColor,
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
            val bottomNavInset = if (useNavigationRail) 0.dp else padding.calculateBottomPadding()
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = padding.calculateTopPadding())
                    .imePadding()
            ) {
                // Medium (Foldables/Landscape) & Expanded (Tablets): Expressive NavigationRail
                if (useNavigationRail) {
                    NavigationRail(
                        containerColor = cs.surfaceContainerLow,
                        contentColor = cs.onSurfaceVariant
                    ) {
                        Spacer(modifier = Modifier.height(8.dp))
                        StudioDestination.entries.forEach { dest ->
                            val active = currentTab == dest
                            NavigationRailItem(
                                selected = active,
                                onClick = {
                                    if (currentTab != dest) {
                                        fireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                        currentTab = dest
                                    }
                                },
                                icon = {
                                    Box {
                                        Icon(
                                            imageVector = destinationIcon(dest),
                                            contentDescription = dest.label,
                                            modifier = Modifier.size(19.dp)
                                        )
                                        if (dest == StudioDestination.JOBS && runningJobs > 0) {
                                            Box(
                                                modifier = Modifier
                                                    .align(Alignment.TopEnd)
                                                    .offset(x = 6.dp, y = (-4).dp)
                                                    .size(14.dp)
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
                                },
                                label = {
                                    Text(
                                        text = dest.label,
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = if (active) FontWeight.Bold else FontWeight.Medium
                                    )
                                },
                                colors = NavigationRailItemDefaults.colors(
                                    selectedIconColor = cs.onSecondaryContainer,
                                    selectedTextColor = cs.onSurface,
                                    indicatorColor = cs.secondaryContainer,
                                    unselectedIconColor = cs.onSurfaceVariant,
                                    unselectedTextColor = cs.onSurfaceVariant
                                )
                            )
                        }
                    }
                    VerticalDivider(color = cardHairlineColor(), thickness = 1.dp)
                }

                // Primary Workspace Pane with Predictive Back Choreography & crisp directional tab switching
                Box(
                    modifier = Modifier
                        .weight(if (showTabletInspectorPane) 1.35f else 1f)
                        .fillMaxHeight()
                        .graphicsLayer {
                            val s = 1f - (predictiveBackProgress * 0.04f)
                            scaleX = s
                            scaleY = s
                            translationX = predictiveBackProgress * 18.dp.toPx()
                        }
                ) {
                    AnimatedContent(
                        targetState = currentTab,
                        transitionSpec = {
                            val dir = if (targetState.ordinal >= initialState.ordinal) 1 else -1
                            (fadeIn(animationSpec = tween(160, easing = FastOutSlowInEasing)) +
                                slideInHorizontally(animationSpec = tween(175, easing = FastOutSlowInEasing)) { w -> dir * (w / 24) })
                                .togetherWith(fadeOut(animationSpec = tween(95, easing = FastOutSlowInEasing)))
                                .using(SizeTransform(clip = false))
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
                                    onReorderAppendedFile = vm::reorderAppendedFile,
                                    onAddAttachment = { addAttachmentLauncher.launch(arrayOf("*/*")) },
                                    onAddCover = {
                                        addCoverLauncher.launch(
                                            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                        )
                                    },
                                    onToggleAttachment = vm::toggleAttachment,
                                    onRemoveAttachment = vm::removeAttachment,
                                    onSegmentTitleChange = vm::updateSegmentTitle,
                                    onOutputFileNameChange = vm::updateOutputFileName,
                                    onToggleOverwriteOriginal = vm::setOverwriteOriginal,
                                    onUpdateTrack = vm::updateTrackById,
                                    onRemoveTrack = vm::removeTrackById,
                                    onMoveTrack = vm::moveTrackById,
                                    onReorderTrack = vm::reorderTrackById,
                                    onSetTrackOrder = vm::setTrackOrder,
                                    onBulkSelectTracks = vm::bulkSetTrackSelection,
                                    onKeepDefaultTracks = vm::keepDefaultTracksOnly,
                                    onMeasureTrackSize = vm::calculateTrackSize,
                                    onUpdateSplit = vm::updateSplitConfig,
                                    onToggleWebmMode = vm::setMuxWebmMode,
                                    onToggleStripGlobalTags = vm::setMuxStripGlobalTags,
                                    onToggleStripTrackTags = vm::setMuxStripTrackTags,
                                    onToggleGenChaptersOnAppend = vm::setMuxGenerateChaptersOnAppend,
                                    onCustomCliArgsChange = vm::updateCustomMuxCliArgs,
                                    liveCommandPreview = if (state.advancedSettings.proCliModeEnabled) vm.buildLiveMuxCommandPreview(state) else "",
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
                                        if (vm.startExtractJob(trackIds, attIds, ch, ogm, tags, cue, ts)) {
                                            currentTab = StudioDestination.JOBS
                                        }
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
                                                onEnableDirectStorage = openAllFilesAccessSettings,
                                                onTitleChange = vm::updateSegmentTitle,
                                                onDateChange = vm::updateDateUtc,
                                                onSegmentUidChange = vm::updateSegmentUid,
                                                onPrevUidChange = vm::updatePrevSegmentUid,
                                                onNextUidChange = vm::updateNextSegmentUid,
                                                onToggleOverwriteOriginal = vm::setOverwriteOriginal,
                                                onUpdateTrack = vm::updateTrackById,
                                                onAddCoverInPlace = {
                                                    addPropEditCoverLauncher.launch(
                                                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                                    )
                                                },
                                                onAddAttachmentInPlace = { addPropEditAttachmentLauncher.launch(arrayOf("*/*")) },
                                                onReplaceAttachmentInPlace = { attId ->
                                                    pendingReplaceAttachmentId = attId
                                                    replacePropEditAttachmentLauncher.launch(arrayOf("*/*"))
                                                },
                                                onRenameAttachmentInPlace = vm::renamePropEditAttachment,
                                                onRemovePendingAttachmentOp = vm::removePendingPropEditAttachmentOp,
                                                onToggleDeleteAttachment = vm::toggleDeleteAttachmentOnPropEdit,
                                                onSetTrackStatsAction = vm::setTrackStatsAction,
                                                onUpdateGlobalTags = vm::updateGlobalTagFields,
                                                onToggleRemoveChapters = vm::toggleRemoveChaptersOnPropEdit,
                                                onToggleRemoveTags = vm::toggleRemoveTagsOnPropEdit,
                                                onCustomCliArgsChange = vm::updateCustomPropEditCliArgs,
                                                liveCommandPreview = if (state.advancedSettings.proCliModeEnabled) vm.buildLivePropEditCommandPreview(state) else "",
                                                onApplyInPlace = {
                                                    vm.applyHeaderEditsInPlace {
                                                        currentTab = StudioDestination.JOBS
                                                    }
                                                }
                                            )
                                        } else {
                                            ChapterEditorScreen(
                                                state = state,
                                                listState = chaptersListState,
                                                bottomNavInset = bottomNavInset,
                                                onOpenFile = { openContainerLauncher.launch(arrayOf("*/*")) },
                                                onEnableDirectStorage = openAllFilesAccessSettings,
                                                onAddChapter = vm::addChapter,
                                                onImportChapters = { importChaptersLauncher.launch(arrayOf("*/*")) },
                                                onImportTimestampsText = vm::importChaptersFromText,
                                                onRemoveChapter = vm::removeChapter,
                                                onToggleOverwriteOriginal = vm::setOverwriteOriginal,
                                                onWriteChapters = {
                                                    vm.applyChaptersOnly {
                                                        currentTab = StudioDestination.JOBS
                                                    }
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

                // Expanded Tablet Two-Pane Detail: Live Container Inspector alongside active editor
                if (showTabletInspectorPane) {
                    VerticalDivider(color = cardHairlineColor(), thickness = 1.dp)
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .background(cs.surfaceContainerLowest)
                    ) {
                        InspectorScreen(
                            state = state,
                            scrollState = detailInspectScrollState,
                            bottomNavInset = 0.dp,
                            onOpenFile = { openContainerLauncher.launch(arrayOf("*/*")) }
                        )
                    }
                }
            }
        }

        // Crisp Solid Tonal Multi-Window Drag-and-Drop Overlay (zero backdrop blur)
        AnimatedVisibility(
            visible = isDragTargetActive,
            enter = fadeIn(ExpressiveMotion.fastEffects()),
            exit = fadeOut(ExpressiveMotion.fastEffects())
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(cs.scrim.copy(alpha = 0.45f))
                    .padding(24.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth(0.85f)
                        .clip(RoundedCornerShape(28.dp))
                        .background(cs.primaryContainer)
                        .border(2.dp, cs.primary, RoundedCornerShape(28.dp))
                        .padding(horizontal = 24.dp, vertical = 28.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Icon(
                        imageVector = StudioIcons.FolderOpen,
                        contentDescription = null,
                        tint = cs.onPrimaryContainer,
                        modifier = Modifier.size(34.dp)
                    )
                    Text(
                        text = "Drop to Import into MKV Studio",
                        style = MaterialTheme.typography.titleLarge,
                        color = cs.onPrimaryContainer
                    )
                    Text(
                        text = if (state.activeFilePath != null) {
                            "Drop an MKV/MP4 to open, audio/subtitle to add track, or image for cover art."
                        } else {
                            "Drop any MKV, MP4, WebM, or Matroska file to inspect & mux."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.onPrimaryContainer
                    )
                }
            }
        }
    }

    // First-run Direct Storage Access (All Files) prompt dialog
    if (showAllFilesPermissionDialog) {
        AlertDialog(
            onDismissRequest = {
                showAllFilesPermissionDialog = false
                vm.markInitialPermissionsPrompted()
            },
            containerColor = cs.surfaceContainerHigh,
            shape = CardShape24,
            title = {
                Text(
                    text = "Allow All Files Access",
                    style = MaterialTheme.typography.titleLarge,
                    color = cs.onSurface
                )
            },
            text = {
                Text(
                    text = "Enable Direct Storage Access so MKV Studio can edit headers, chapters, cover art, and XML tags directly in-place without copying entire video files.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = cs.onSurfaceVariant
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        showAllFilesPermissionDialog = false
                        vm.markInitialPermissionsPrompted()
                        openAllFilesAccessSettings()
                    },
                    shape = CircleShape
                ) {
                    Text("Grant Access")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        showAllFilesPermissionDialog = false
                        vm.markInitialPermissionsPrompted()
                    }
                ) {
                    Text("Not Now")
                }
            }
        )
    }

    // Settings Bottom Sheet (Appearance + Contrast + Storage & Guard + Advanced MKVToolNix Settings + Changelog + About)
    if (showSettingsSheet) {
        SettingsBottomSheet(
            state = state,
            onDismiss = { showSettingsSheet = false },
            onSelectTheme = vm::setThemeMode,
            onSelectAccent = vm::setAccentPalette,
            onSelectContrast = vm::setContrastLevel,
            onToggleOverwrite = vm::setOverwriteOriginal,
            onToggleHaptics = vm::setHapticsEnabled,
            onOpenDirectStorageSettings = openAllFilesAccessSettings,
            onToggleLowBatteryGuard = vm::setLowBatteryGuardEnabled,
            onUpdateAdvancedSettings = vm::updateAdvancedSettings,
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
    onSelectContrast: (AppContrastLevel) -> Unit,
    onToggleOverwrite: (Boolean) -> Unit,
    onToggleHaptics: (Boolean) -> Unit,
    onOpenDirectStorageSettings: () -> Unit,
    onToggleLowBatteryGuard: (Boolean) -> Unit,
    onUpdateAdvancedSettings: ((AdvancedMkvSettings) -> AdvancedMkvSettings) -> Unit,
    onClearCache: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current
    val fireHaptic = rememberStudioHaptic()
    var advancedExpanded by remember { mutableStateOf(false) }
    var changelogExpanded by remember { mutableStateOf(false) }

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
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(cs.surfaceContainerLow)
                        .statusBarsPadding()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 18.dp, vertical = 14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Settings",
                            style = MaterialTheme.typography.headlineMedium,
                            color = cs.onSurface
                        )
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
                                contentDescription = "Close Settings",
                                tint = cs.onSurfaceVariant,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }
                    HorizontalDivider(color = cardHairlineColor(), thickness = 1.dp)
                }

                Column(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                        .navigationBarsPadding()
                        .padding(horizontal = 18.dp, vertical = 14.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {

            // 1. Appearance (Theme Mode + Android 17 Contrast Level + Tri-Tone Accent Swatches)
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
                    text = "Contrast Level",
                    style = MaterialTheme.typography.bodySmall,
                    color = cs.onSurfaceVariant
                )
                ExpressiveConnectedButtonGroup(
                    items = AppContrastLevel.entries.map { it.label },
                    selectedIndex = AppContrastLevel.entries.indexOf(state.contrastLevel).coerceAtLeast(0),
                    onSelect = { idx -> onSelectContrast(AppContrastLevel.entries[idx]) }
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
                                    fireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                                    onSelectAccent(palette)
                                }
                                .padding(vertical = 9.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            ExpressiveTriToneSwatch(
                                primary = pCol,
                                secondary = sCol,
                                tertiary = tCol,
                                selected = selected,
                                size = 32.dp
                            )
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
                            text = "Android 17 semantic haptic feedback on toggles, filters & track reordering.",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant
                        )
                    }
                    ExpressiveSwitch(
                        checked = state.hapticsEnabled,
                        onCheckedChange = onToggleHaptics
                    )
                }
                // #33 Direct Storage Access (Zero-Copy All Files Access)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(cs.surfaceContainerLow)
                        .border(1.dp, cardHairlineColor(), RoundedCornerShape(14.dp))
                        .clickable {
                            fireHaptic(StudioHaptic.CONFIRM)
                            onOpenDirectStorageSettings()
                        }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = "Direct Storage Access",
                                style = MaterialTheme.typography.labelLarge,
                                color = cs.onSurface
                            )
                            MicroChip(
                                label = if (state.hasAllFilesAccess) "ZERO-COPY" else "SAF MODE",
                                emphasized = state.hasAllFilesAccess,
                                tintBg = if (state.hasAllFilesAccess) sp.successBg else cs.surfaceContainerHigh,
                                tintFg = if (state.hasAllFilesAccess) sp.successFg else cs.onSurfaceVariant,
                                monospace = true
                            )
                        }
                        Text(
                            text = if (state.hasAllFilesAccess) {
                                "All Files Access granted. In-place mkvpropedit patches MKVs directly on disk with zero copy."
                            } else {
                                "Grant All Files Access so in-place header/cover/chapter edits never copy or rewrite the entire MKV."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant
                        )
                    }
                    Box(
                        modifier = Modifier
                            .clip(PillShape12)
                            .background(if (state.hasAllFilesAccess) cs.surfaceContainerHigh else cs.primaryContainer)
                            .padding(horizontal = 10.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = if (state.hasAllFilesAccess) "Manage" else "Enable",
                            style = MaterialTheme.typography.labelMedium,
                            color = if (state.hasAllFilesAccess) cs.onSurfaceVariant else cs.onPrimaryContainer
                        )
                    }
                }
                // #37 Low-Battery Queue Guard
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(cs.surfaceContainerLow)
                        .border(1.dp, cardHairlineColor(), RoundedCornerShape(14.dp))
                        .clickable {
                            onToggleLowBatteryGuard(!state.lowBatteryGuardEnabled)
                        }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Low-Battery Queue Guard",
                            style = MaterialTheme.typography.labelLarge,
                            color = cs.onSurface
                        )
                        Text(
                            text = "Warns before starting heavy mux/extract jobs when battery is below 15% and unplugged.",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant
                        )
                    }
                    ExpressiveSwitch(
                        checked = state.lowBatteryGuardEnabled,
                        onCheckedChange = onToggleLowBatteryGuard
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
                                fireHaptic(StudioHaptic.CONFIRM)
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

            // 2b. Advanced MKVToolNix Settings (Optional Power Controls)
            val adv = state.advancedSettings
            val advCount = adv.enabledCount()
            StudioAccordionCard(
                title = "Advanced MKVToolNix Settings",
                badge = if (advCount > 0) "$advCount active" else "Off",
                icon = StudioIcons.Sliders,
                expanded = advancedExpanded,
                onToggle = { advancedExpanded = !advancedExpanded },
                badgeHighlighted = advCount > 0
            ) {
                val advItems: List<Triple<String, String, Pair<Boolean, (Boolean) -> Unit>>> = listOf(
                    Triple(
                        "Lossless Trim & Clip Cutting",
                        "Adds Trim Parts (--split parts:) timestamp range builder in Mux Splitting.",
                        adv.trimClipEnabled to { v -> onUpdateAdvancedSettings { it.copy(trimClipEnabled = v) } }
                    ),
                    Triple(
                        "Audio Core Strip & AAC SBR",
                        "Adds --reduce-to-core (DTS-HD/TrueHD) and --aac-is-sbr in Track Properties.",
                        adv.audioAdvancedEnabled to { v -> onUpdateAdvancedSettings { it.copy(audioAdvancedEnabled = v) } }
                    ),
                    Triple(
                        "Video Geometry, Crop, FPS & HDR10",
                        "Reveals Display Dims, Pixel Crop, 3D Stereo, FPS & HDR10 colorimetry in Mux Track Properties.",
                        adv.videoGeometryHdrEnabled to { v -> onUpdateAdvancedSettings { it.copy(videoGeometryHdrEnabled = v) } }
                    ),
                    Triple(
                        "Matroska v4 Flags & BCP 47",
                        "Reveals Original, Visual Impaired, Text Descriptions & Language IETF in Mux Track Properties.",
                        adv.matroskaV4FlagsEnabled to { v -> onUpdateAdvancedSettings { it.copy(matroskaV4FlagsEnabled = v) } }
                    ),
                    Triple(
                        "Sub Charset, WebM & Tag Sanitizer",
                        "Reveals --sub-charset, --webm mode, strip global/track tags & auto-chapters on append.",
                        adv.subWebmSanitizerEnabled to { v -> onUpdateAdvancedSettings { it.copy(subWebmSanitizerEnabled = v) } }
                    ),
                    Triple(
                        "Command Preview & Custom CLI Flags",
                        "Shows live mkvmerge / mkvpropedit command preview & extra custom CLI arguments input.",
                        adv.proCliModeEnabled to { v -> onUpdateAdvancedSettings { it.copy(proCliModeEnabled = v) } }
                    ),
                    Triple(
                        "Container Health Audit & Chapter Tools",
                        "Adds automatic Container Health Audit in Inspector + YouTube timestamp paste-import & OGM/XML copy in Chapters.",
                        adv.healthAuditAndChapterToolsEnabled to { v -> onUpdateAdvancedSettings { it.copy(healthAuditAndChapterToolsEnabled = v) } }
                    )
                )
                Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                    advItems.forEachIndexed { idx, (label, desc, pair) ->
                        val (checked, onChange) = pair
                        val shape = segmentedItemShape(idx, advItems.size, outer = 16.dp, inner = 4.dp)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(shape)
                                .background(cs.surfaceContainerLow)
                                .border(1.dp, cardHairlineColor(), shape)
                                .clickable {
                                    onChange(!checked)
                                }
                                .padding(horizontal = 11.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelLarge,
                                    color = cs.onSurface
                                )
                                Text(
                                    text = desc,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = cs.onSurfaceVariant
                                )
                            }
                            ExpressiveSwitch(
                                checked = checked,
                                onCheckedChange = onChange
                            )
                        }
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
                    Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                        MicroChip(label = "API 37", emphasized = true, monospace = true)
                        MicroChip(label = "arm64-v8a", emphasized = false, monospace = true)
                    }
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
    }
}
