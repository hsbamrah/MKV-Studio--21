package com.mkvstudio.android.viewmodel

import android.app.Application
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.os.BatteryManager
import android.os.SystemClock
import androidx.compose.runtime.Immutable
import androidx.core.content.ContextCompat
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.mkvstudio.android.core.engine.ExecutionEvent
import com.mkvstudio.android.core.engine.MkvBinaryRunner
import com.mkvstudio.android.core.engine.MkvCommandBuilder
import com.mkvstudio.android.core.storage.SafStorageHelper
import com.mkvstudio.android.data.model.*
import com.mkvstudio.android.service.MkvJobControlBus
import com.mkvstudio.android.service.MkvJobService
import android.app.NotificationManager
import android.app.PendingIntent
import androidx.core.app.NotificationCompat
import com.mkvstudio.android.MainActivity
import com.mkvstudio.android.MkvStudioApp
import com.mkvstudio.android.R
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicLong

@Immutable
data class MkvStudioUiState(
    val activeFilePath: String? = null,
    val activeFileUri: String? = null,
    val isDirectFilePath: Boolean = false,
    val hasAllFilesAccess: Boolean = false,
    val overwriteOriginal: Boolean = true,
    val lowBatteryGuardEnabled: Boolean = true,
    val lowBatteryWarning: String? = null,
    val advancedSettings: AdvancedMkvSettings = AdvancedMkvSettings(),
    val muxWebmMode: Boolean = false,
    val muxStripGlobalTags: Boolean = false,
    val muxStripTrackTags: Boolean = false,
    val muxGenerateChaptersOnAppend: Boolean = false,
    val customMuxCliArgs: String = "",
    val customPropEditCliArgs: String = "",
    val themeMode: AppThemeMode = AppThemeMode.SYSTEM,
    val accentPalette: AppAccentPalette = AppAccentPalette.COBALT,
    val contrastLevel: AppContrastLevel = AppContrastLevel.SYSTEM,
    val hapticsEnabled: Boolean = true,
    val recentFiles: List<RecentFileEntry> = emptyList(),
    val coverPreviewPath: String? = null,
    val activeFileName: String = "No Matroska file loaded",
    val containerType: String = "Matroska",
    val isMatroskaContainer: Boolean = true,
    val fileSizeBytes: Long = 0L,
    val segmentTitle: String = "",
    val dateUtc: String = "",
    val segmentUid: String = "",
    val prevSegmentUid: String = "",
    val nextSegmentUid: String = "",
    val originalSegmentTitle: String = "",
    val originalDateUtc: String = "",
    val originalSegmentUid: String = "",
    val originalPrevSegmentUid: String = "",
    val originalNextSegmentUid: String = "",
    val originalTrackHeaders: Map<Int, TrackHeaderSnapshot> = emptyMap(),
    val initialPermissionsPrompted: Boolean = true,
    val propEditAttachmentOps: List<PropEditAttachmentOp> = emptyList(),
    val trackStatsAction: TrackStatsAction = TrackStatsAction.NONE,
    val globalTagFields: GlobalTagFields = GlobalTagFields(),
    val originalGlobalTagFields: GlobalTagFields = GlobalTagFields(),
    val outputFileName: String = "output_muxed.mkv",
    val outputDirectoryPath: String = "",
    val availableStorageBytes: Long = 0L,
    val muxingApp: String = "",
    val writingApp: String = "",
    val durationSeconds: Long = 0L,
    val globalTagsCount: Int = 0,
    val sourceChapterCount: Int = 0,
    val tracks: List<EditableTrack> = emptyList(),
    val appendedFiles: List<AppendedFile> = emptyList(),
    val attachments: List<EditableAttachment> = emptyList(),
    val chapters: List<EditableChapter> = emptyList(),
    val chaptersModified: Boolean = false,
    val deleteAttachmentIds: Set<Int> = emptySet(),
    val removeChaptersOnPropEdit: Boolean = false,
    val removeTagsOnPropEdit: Boolean = false,
    val splitConfig: SplitConfig = SplitConfig(),
    val rawIdentifyJson: String = "",
    val ebmlTreeDump: String = "",
    val jobs: List<MkvJobRecord> = emptyList(),
    val binaryStatus: Map<MkvTool, Boolean> = emptyMap(),
    val toolVersions: Map<MkvTool, String> = emptyMap(),
    val cacheUsageBytes: Long = 0L,
    val isLoadingFile: Boolean = false,
    val loadProgress: Int? = null,
    val statusMessage: String? = null,
    val errorMessage: String? = null
)

private data class OverwriteTarget(
    val directPath: String?,
    val uriString: String?,
    val stagedPathToSync: String?,
    val isInPlaceAlready: Boolean = false
)

class MkvStudioViewModel(application: Application) : AndroidViewModel(application) {

    private val runner = MkvBinaryRunner(application)
    private val storage = SafStorageHelper(application)
    private val prefs = application.getSharedPreferences("mkv_studio_prefs", Context.MODE_PRIVATE)
    private val prefsJson = Json { ignoreUnknownKeys = true; isLenient = true }
    private var pendingGuardedAction: (() -> Unit)? = null
    private var loadContainerJob: Job? = null
    private val chapterUidCounter = AtomicLong(System.currentTimeMillis())
    private val inFlightProtectedPaths: MutableSet<String> = ConcurrentHashMap.newKeySet()
    private val activeJobCoroutines = ConcurrentHashMap<String, Job>()
    private val pendingJobQueue = ArrayDeque<PendingJobSpec>()

    private data class PendingJobSpec(
        val jobId: String,
        val title: String,
        val tool: MkvTool,
        val args: List<String>,
        val outputPath: String?,
        val overwriteTarget: OverwriteTarget?,
        val tempFilesToProtect: List<String>
    )

    private fun loadSavedThemeMode(): AppThemeMode {
        val raw = prefs.getString("theme_mode", AppThemeMode.SYSTEM.name)
        return AppThemeMode.entries.firstOrNull { it.name == raw } ?: AppThemeMode.SYSTEM
    }

    private fun loadSavedAccentPalette(): AppAccentPalette {
        val defaultAccent = AppAccentPalette.COBALT
        val raw = prefs.getString("accent_palette", defaultAccent.name)
        return AppAccentPalette.entries.firstOrNull { it.name == raw } ?: defaultAccent
    }

    private fun loadSavedContrastLevel(): AppContrastLevel {
        val raw = prefs.getString("contrast_level", AppContrastLevel.SYSTEM.name)
        return AppContrastLevel.entries.firstOrNull { it.name == raw } ?: AppContrastLevel.SYSTEM
    }

    private fun loadSavedAdvancedSettings(): AdvancedMkvSettings = AdvancedMkvSettings(
        trimClipEnabled = prefs.getBoolean("adv_trim_clip", false),
        audioAdvancedEnabled = prefs.getBoolean("adv_audio", false),
        videoGeometryHdrEnabled = prefs.getBoolean("adv_video_hdr", false),
        matroskaV4FlagsEnabled = prefs.getBoolean("adv_v4_flags", false),
        subWebmSanitizerEnabled = prefs.getBoolean("adv_sub_webm", false),
        proCliModeEnabled = prefs.getBoolean("adv_pro_cli", false),
        healthAuditAndChapterToolsEnabled = prefs.getBoolean("adv_health_chapters", false)
    )

    private fun saveAdvancedSettings(settings: AdvancedMkvSettings) {
        prefs.edit()
            .putBoolean("adv_trim_clip", settings.trimClipEnabled)
            .putBoolean("adv_audio", settings.audioAdvancedEnabled)
            .putBoolean("adv_video_hdr", settings.videoGeometryHdrEnabled)
            .putBoolean("adv_v4_flags", settings.matroskaV4FlagsEnabled)
            .putBoolean("adv_sub_webm", settings.subWebmSanitizerEnabled)
            .putBoolean("adv_pro_cli", settings.proCliModeEnabled)
            .putBoolean("adv_health_chapters", settings.healthAuditAndChapterToolsEnabled)
            .apply()
    }

    private fun loadRecentFiles(): List<RecentFileEntry> {
        val raw = prefs.getString("recent_files_json", null) ?: return emptyList()
        return runCatching { prefsJson.decodeFromString<List<RecentFileEntry>>(raw) }.getOrDefault(emptyList())
    }

    private fun saveRecentFiles(list: List<RecentFileEntry>) {
        runCatching {
            prefs.edit().putString("recent_files_json", prefsJson.encodeToString(list)).apply()
        }
    }

    private val _uiState = MutableStateFlow(
        MkvStudioUiState(
            hasAllFilesAccess = storage.hasAllFilesAccess(),
            initialPermissionsPrompted = prefs.getBoolean("initial_permissions_prompted", false),
            overwriteOriginal = prefs.getBoolean("overwrite_original", true),
            lowBatteryGuardEnabled = prefs.getBoolean("low_battery_guard", true),
            advancedSettings = loadSavedAdvancedSettings(),
            themeMode = loadSavedThemeMode(),
            accentPalette = loadSavedAccentPalette(),
            contrastLevel = loadSavedContrastLevel(),
            hapticsEnabled = prefs.getBoolean("haptics_enabled", true),
            binaryStatus = MkvTool.entries.associateWith { true }
        )
    )
    val uiState: StateFlow<MkvStudioUiState> = _uiState.asStateFlow()

    init {
        MkvJobControlBus.onCancelRequested = { jobId ->
            viewModelScope.launch { cancelJob(jobId) }
        }
        viewModelScope.launch {
            // Hydrate lightweight local metadata off the Main thread immediately so frame 1 is silky-smooth
            val (recents, outDirPath, binaries, availNow) = withContext(Dispatchers.IO) {
                QuadStartupInfo(
                    recentFiles = loadRecentFiles(),
                    outputDirectoryPath = storage.outputDir.absolutePath,
                    binaryStatus = runner.areBinariesAvailable(),
                    availableStorageBytes = storage.getAvailableOutputSpaceBytes()
                )
            }
            _uiState.update {
                it.copy(
                    recentFiles = recents,
                    outputDirectoryPath = outDirPath,
                    binaryStatus = binaries,
                    availableStorageBytes = availNow,
                    hasAllFilesAccess = storage.hasAllFilesAccess()
                )
            }
            // Defer heavy cache directory walk and 4x native C++ --version subprocess forks until after UI settles
            delay(1500L)
            withContext(Dispatchers.IO) {
                val s = _uiState.value
                storage.clearUnnecessaryCaches(keepPaths = activeProtectedPaths(s))
            }
            val versions = runner.queryToolVersions()
            val (availAfter, cacheBytes) = withContext(Dispatchers.IO) {
                val s = _uiState.value
                storage.getAvailableOutputSpaceBytes() to
                    storage.getCacheUsageBytes(activeProtectedPaths(s), deletableJobOutputPaths(s))
            }
            _uiState.update {
                it.copy(
                    toolVersions = versions,
                    availableStorageBytes = availAfter,
                    cacheUsageBytes = cacheBytes,
                    hasAllFilesAccess = storage.hasAllFilesAccess()
                )
            }
        }
    }

    private data class QuadStartupInfo(
        val recentFiles: List<RecentFileEntry>,
        val outputDirectoryPath: String,
        val binaryStatus: Map<MkvTool, Boolean>,
        val availableStorageBytes: Long
    )

    fun markInitialPermissionsPrompted() {
        prefs.edit().putBoolean("initial_permissions_prompted", true).apply()
        _uiState.update { it.copy(initialPermissionsPrompted = true) }
    }

    override fun onCleared() {
        MkvJobControlBus.onCancelRequested = null
        super.onCleared()
    }

    fun dismissError() = _uiState.update { it.copy(errorMessage = null) }
    fun dismissStatus() = _uiState.update { it.copy(statusMessage = null) }

    fun dismissLowBatteryWarning() {
        pendingGuardedAction = null
        _uiState.update { it.copy(lowBatteryWarning = null) }
    }

    fun bypassLowBatteryAndRun() {
        val action = pendingGuardedAction
        pendingGuardedAction = null
        _uiState.update { it.copy(lowBatteryWarning = null) }
        action?.invoke()
    }

    private fun readLowBatteryPercentIfUnplugged(): Int? {
        val ctx = getApplication<Application>()
        return runCatching {
            val intent = ctx.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
            val scale = intent?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
            val status = intent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
            val isCharging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
                status == BatteryManager.BATTERY_STATUS_FULL
            if (level in 0..scale && scale > 0) {
                val pct = (level * 100) / scale
                if (!isCharging && pct < 15) pct else null
            } else null
        }.getOrNull()
    }

    fun refreshAllFilesAccess() {
        val granted = storage.hasAllFilesAccess()
        _uiState.update { it.copy(hasAllFilesAccess = granted) }
        // If user just granted Direct Storage Access while a SAF-staged file is loaded, upgrade it to direct zero-copy path!
        val cur = _uiState.value
        if (granted && !cur.isDirectFilePath && !cur.activeFileUri.isNullOrBlank()) {
            viewModelScope.launch {
                val resolved = withContext(Dispatchers.IO) {
                    runCatching { storage.tryResolveDirectReadableFile(Uri.parse(cur.activeFileUri)) }.getOrNull()
                }
                if (resolved != null && resolved.exists() && resolved.canWrite()) {
                    _uiState.update { s ->
                        if (s.activeFileUri == cur.activeFileUri) {
                            s.copy(
                                activeFilePath = resolved.absolutePath,
                                isDirectFilePath = true,
                                tracks = s.tracks.map { tr ->
                                    if (!tr.isExternal) tr.copy(sourcePath = resolved.absolutePath) else tr
                                }
                            )
                        } else s
                    }
                    refreshAvailableStorage()
                }
            }
        }
    }

    fun setLowBatteryGuardEnabled(enabled: Boolean) {
        prefs.edit().putBoolean("low_battery_guard", enabled).apply()
        _uiState.update { it.copy(lowBatteryGuardEnabled = enabled) }
    }

    fun updateAdvancedSettings(transform: (AdvancedMkvSettings) -> AdvancedMkvSettings) {
        val next = transform(_uiState.value.advancedSettings)
        saveAdvancedSettings(next)
        _uiState.update { it.copy(advancedSettings = next) }
    }

    fun setMuxWebmMode(enabled: Boolean) = _uiState.update { it.copy(muxWebmMode = enabled) }
    fun setMuxStripGlobalTags(enabled: Boolean) = _uiState.update { it.copy(muxStripGlobalTags = enabled) }
    fun setMuxStripTrackTags(enabled: Boolean) = _uiState.update { it.copy(muxStripTrackTags = enabled) }
    fun setMuxGenerateChaptersOnAppend(enabled: Boolean) = _uiState.update { it.copy(muxGenerateChaptersOnAppend = enabled) }
    fun updateCustomMuxCliArgs(raw: String) = _uiState.update { it.copy(customMuxCliArgs = raw) }
    fun updateCustomPropEditCliArgs(raw: String) = _uiState.update { it.copy(customPropEditCliArgs = raw) }
    fun updateSegmentUid(uid: String) = _uiState.update { it.copy(segmentUid = uid) }
    fun updatePrevSegmentUid(uid: String) = _uiState.update { it.copy(prevSegmentUid = uid) }
    fun updateNextSegmentUid(uid: String) = _uiState.update { it.copy(nextSegmentUid = uid) }
    fun setTrackStatsAction(action: TrackStatsAction) = _uiState.update { it.copy(trackStatsAction = action) }
    fun updateGlobalTagFields(transform: (GlobalTagFields) -> GlobalTagFields) =
        _uiState.update {
            it.copy(
                globalTagFields = transform(it.globalTagFields),
                removeTagsOnPropEdit = false
            )
        }

    private fun snapshotTrack(tr: EditableTrack) = TrackHeaderSnapshot(
        name = tr.name,
        language = tr.language,
        languageIetf = tr.languageIetf,
        defaultTrack = tr.defaultTrack,
        forcedTrack = tr.forcedTrack,
        trackEnabledFlag = tr.trackEnabledFlag,
        commentaryFlag = tr.commentaryFlag,
        hearingImpairedFlag = tr.hearingImpairedFlag,
        originalFlag = tr.originalFlag,
        visualImpairedFlag = tr.visualImpairedFlag,
        textDescriptionsFlag = tr.textDescriptionsFlag,
        displayDimensions = tr.displayDimensions,
        stereoMode = tr.stereoMode,
        cropLeft = tr.cropLeft,
        cropTop = tr.cropTop,
        cropRight = tr.cropRight,
        cropBottom = tr.cropBottom,
        colourMatrix = tr.colourMatrix,
        colourRange = tr.colourRange,
        colourTransfer = tr.colourTransfer,
        colourPrimaries = tr.colourPrimaries,
        maxCll = tr.maxCll,
        maxFall = tr.maxFall,
        maxLuminance = tr.maxLuminance,
        minLuminance = tr.minLuminance
    )

    private fun activeProtectedPaths(state: MkvStudioUiState): Set<String> = buildSet {
        addAll(inFlightProtectedPaths)
        state.activeFilePath?.let { add(it) }
        state.coverPreviewPath?.let { add(it) }
        state.tracks.forEach { add(it.sourcePath) }
        state.appendedFiles.forEach { add(it.path) }
        state.attachments.mapNotNull { it.localPath }.forEach { add(it) }
        state.propEditAttachmentOps.mapNotNull { it.localPath }.forEach { add(it) }
        pendingJobQueue.forEach { p -> addAll(p.tempFilesToProtect) }
        state.jobs.forEach { job ->
            val path = job.outputPath ?: return@forEach
            val isUnsavedOrActive = job.status == JobStatus.RUNNING ||
                job.status == JobStatus.QUEUED ||
                (job.status == JobStatus.COMPLETED && job.saveStatus != JobSaveStatus.SAVED)
            if (isUnsavedOrActive) add(path)
        }
    }

    private fun deletableJobOutputPaths(state: MkvStudioUiState): Set<String> = buildSet {
        state.jobs.forEach { job ->
            val path = job.outputPath ?: return@forEach
            val canDelete = job.saveStatus == JobSaveStatus.SAVED ||
                job.status == JobStatus.FAILED ||
                job.status == JobStatus.CANCELLED
            if (canDelete) add(path)
        }
    }

    fun refreshAvailableStorage() {
        viewModelScope.launch {
            val state = _uiState.value
            val (avail, cacheBytes) = withContext(Dispatchers.IO) {
                storage.getAvailableOutputSpaceBytes() to storage.getCacheUsageBytes(
                    keepPaths = activeProtectedPaths(state),
                    deletableOutputPaths = deletableJobOutputPaths(state)
                )
            }
            _uiState.update {
                it.copy(
                    availableStorageBytes = avail,
                    cacheUsageBytes = cacheBytes
                )
            }
        }
    }

    fun clearTemporaryCache() {
        viewModelScope.launch {
            val state = _uiState.value
            val protectedPaths = activeProtectedPaths(state)
            val deletableOutputs = deletableJobOutputPaths(state)
            val (freed, avail, remainingCache) = withContext(Dispatchers.IO) {
                val cleared = storage.clearUnnecessaryCaches(protectedPaths, deletableOutputs)
                val freeSpace = storage.getAvailableOutputSpaceBytes()
                val remCache = storage.getCacheUsageBytes(protectedPaths, deletableOutputs)
                Triple(cleared, freeSpace, remCache)
            }
            _uiState.update {
                it.copy(
                    availableStorageBytes = avail,
                    cacheUsageBytes = remainingCache,
                    statusMessage = if (freed > 0L) {
                        "Cleared ${formatCompactBytes(freed)} from cache"
                    } else {
                        "Cache is already clean"
                    }
                )
            }
        }
    }

    fun setThemeMode(mode: AppThemeMode) {
        prefs.edit().putString("theme_mode", mode.name).apply()
        _uiState.update { it.copy(themeMode = mode) }
    }

    fun setAccentPalette(palette: AppAccentPalette) {
        prefs.edit().putString("accent_palette", palette.name).apply()
        _uiState.update { it.copy(accentPalette = palette) }
    }

    fun setContrastLevel(level: AppContrastLevel) {
        prefs.edit().putString("contrast_level", level.name).apply()
        _uiState.update { it.copy(contrastLevel = level) }
    }

    fun setOverwriteOriginal(enabled: Boolean) {
        prefs.edit().putBoolean("overwrite_original", enabled).apply()
        _uiState.update { it.copy(overwriteOriginal = enabled) }
    }

    fun setHapticsEnabled(enabled: Boolean) {
        prefs.edit().putBoolean("haptics_enabled", enabled).apply()
        _uiState.update { it.copy(hapticsEnabled = enabled) }
    }

    fun openRecentFile(entry: RecentFileEntry) {
        runCatching { Uri.parse(entry.uriString) }
            .onSuccess { loadPrimaryContainer(it) }
            .onFailure {
                _uiState.update { it.copy(errorMessage = "Could not reopen ${entry.displayName}. Please open it again via the file picker.") }
            }
    }

    fun removeRecentFile(uriString: String) {
        val next = _uiState.value.recentFiles.filterNot { it.uriString == uriString }
        saveRecentFiles(next)
        _uiState.update { it.copy(recentFiles = next) }
    }

    fun clearFinishedJobs() {
        _uiState.update { state ->
            state.copy(
                jobs = state.jobs.filter { it.status == JobStatus.RUNNING || it.status == JobStatus.QUEUED },
                statusMessage = "Cleared finished jobs"
            )
        }
        refreshAvailableStorage()
    }

    private fun recordRecentFile(uriString: String, displayName: String, sizeBytes: Long, containerType: String) {
        val entry = RecentFileEntry(
            uriString = uriString,
            displayName = displayName,
            sizeBytes = sizeBytes,
            containerType = containerType
        )
        val next = (listOf(entry) + _uiState.value.recentFiles.filterNot { it.uriString == uriString }).take(5)
        saveRecentFiles(next)
        _uiState.update { it.copy(recentFiles = next) }
    }

    private fun canOverwriteActiveContainer(state: MkvStudioUiState = _uiState.value): Boolean {
        return state.activeFilePath != null &&
            state.isMatroskaContainer &&
            (state.isDirectFilePath || !state.activeFileUri.isNullOrBlank())
    }

    fun clearLoadedInput() {
        _uiState.update {
            it.copy(
                activeFilePath = null,
                activeFileUri = null,
                isDirectFilePath = false,
                coverPreviewPath = null,
                activeFileName = "No Matroska file loaded",
                containerType = "Matroska",
                isMatroskaContainer = true,
                fileSizeBytes = 0L,
                segmentTitle = "",
                dateUtc = "",
                segmentUid = "",
                prevSegmentUid = "",
                nextSegmentUid = "",
                originalSegmentTitle = "",
                originalDateUtc = "",
                originalSegmentUid = "",
                originalPrevSegmentUid = "",
                originalNextSegmentUid = "",
                originalTrackHeaders = emptyMap(),
                propEditAttachmentOps = emptyList(),
                trackStatsAction = TrackStatsAction.NONE,
                globalTagFields = GlobalTagFields(),
                originalGlobalTagFields = GlobalTagFields(),
                outputFileName = "output_muxed.mkv",
                muxingApp = "",
                writingApp = "",
                durationSeconds = 0L,
                globalTagsCount = 0,
                sourceChapterCount = 0,
                tracks = emptyList(),
                appendedFiles = emptyList(),
                attachments = emptyList(),
                chapters = emptyList(),
                chaptersModified = false,
                deleteAttachmentIds = emptySet(),
                removeChaptersOnPropEdit = false,
                removeTagsOnPropEdit = false,
                splitConfig = SplitConfig(),
                rawIdentifyJson = "",
                ebmlTreeDump = "",
                errorMessage = null,
                statusMessage = null
            )
        }
        viewModelScope.launch {
            val s = _uiState.value
            val protectedPaths = activeProtectedPaths(s)
            val deletableOutputs = deletableJobOutputPaths(s)
            val (avail, cacheBytes) = withContext(Dispatchers.IO) {
                storage.clearUnnecessaryCaches(protectedPaths, deletableOutputs)
                storage.getAvailableOutputSpaceBytes() to storage.getCacheUsageBytes(protectedPaths, deletableOutputs)
            }
            _uiState.update {
                it.copy(
                    availableStorageBytes = avail,
                    cacheUsageBytes = cacheBytes
                )
            }
        }
    }

    fun estimateMuxOutputBytes(state: MkvStudioUiState = _uiState.value): Long {
        val selectedTracks = state.tracks.filter { it.selectedForMux }
        if (selectedTracks.isEmpty()) return 0L

        val primarySelected = selectedTracks.filterNot { it.isExternal }
        val externalSelected = selectedTracks.filter { it.isExternal }

        val primaryBytes = when {
            primarySelected.isEmpty() -> 0L
            primarySelected.all { (it.sizeBytes ?: 0L) > 0L } -> primarySelected.sumOf { it.sizeBytes ?: 0L }
            else -> state.fileSizeBytes
        }

        val externalBytesBySource = externalSelected.groupBy { it.sourcePath }.entries.sumOf { (path, group) ->
            if (group.all { (it.sizeBytes ?: 0L) > 0L }) {
                group.sumOf { it.sizeBytes ?: 0L }
            } else {
                File(path).length().coerceAtLeast(0L)
            }
        }

        val attachmentBytes = state.attachments.filter { it.enabled }.sumOf { it.sizeBytes.coerceAtLeast(0L) }
        val appendedBytes = state.appendedFiles.sumOf { it.sizeBytes.coerceAtLeast(0L) }
        val isUnmodifiedContainer = externalSelected.isEmpty() &&
            state.appendedFiles.isEmpty() &&
            state.attachments.none { it.isExternal && it.enabled } &&
            state.attachments.none { !it.isExternal && !it.enabled } &&
            primarySelected.size == state.tracks.count { !it.isExternal } &&
            state.fileSizeBytes > 0L
        if (isUnmodifiedContainer) return state.fileSizeBytes
        val rawTotal = primaryBytes + externalBytesBySource + attachmentBytes + appendedBytes
        return if (rawTotal > 0L) (rawTotal * 1.02).toLong() else 0L
    }

    private fun formatCompactBytes(bytes: Long): String {
        val b = bytes.coerceAtLeast(0L)
        return when {
            b >= 1_073_741_824L -> String.format("%.2f GB", b / 1_073_741_824.0)
            b >= 1_048_576L -> String.format("%.1f MB", b / 1_048_576.0)
            b >= 1_024L -> String.format("%.0f KB", b / 1_024.0)
            else -> "$b B"
        }
    }

    fun loadPrimaryContainer(uri: Uri) {
        loadContainerJob?.cancel()
        loadContainerJob = viewModelScope.launch {
            val meta = withContext(Dispatchers.IO) { storage.queryMeta(uri) }
            _uiState.update {
                it.copy(
                    isLoadingFile = true,
                    loadProgress = 0,
                    errorMessage = null,
                    statusMessage = "Importing ${meta.displayName}..."
                )
            }

            var stagedPath: String? = null
            runCatching {
                val staged = storage.stageInputUri(
                    uri = uri,
                    isPrimaryContainer = true,
                    onProgress = { pct ->
                        _uiState.update {
                            it.copy(
                                loadProgress = pct,
                                statusMessage = if (pct < 100) {
                                    "Importing ${meta.displayName} ($pct%)..."
                                } else {
                                    "Inspecting tracks with mkvmerge..."
                                }
                            )
                        }
                    }
                )
                stagedPath = staged.file.absolutePath
                inFlightProtectedPaths.add(staged.file.absolutePath)

                _uiState.update {
                    it.copy(loadProgress = null, statusMessage = "Inspecting tracks with mkvmerge...")
                }

                val identified = runner.identifyContainer(staged.file.absolutePath).getOrThrow()
                val info = identified.parsed
                val baseName = staged.displayName.substringBeforeLast('.')
                val cType = info.container.type.ifBlank { "Matroska" }
                val isMkv = cType.contains("Matroska", ignoreCase = true) ||
                    cType.contains("WebM", ignoreCase = true)

                val durSec = ((info.container.properties.duration ?: 0.0) / 1_000_000_000.0).toLong()
                val rawTracks = info.tracks.mapIndexed { idx, t ->
                    val normalizedType = MkvCommandBuilder.normalizeTrackType(
                        probedType = t.type,
                        codec = t.codec,
                        codecId = t.properties.codecId,
                        extension = staged.displayName.substringAfterLast('.', ""),
                        preferredType = null
                    )
                    val (resolvedSize, isEst) = resolveInitialTrackSize(t.properties, durSec)
                    EditableTrack(
                        id = t.id,
                        sourceTrackId = t.id,
                        trackNumber = t.properties.number ?: (idx + 1),
                        sourcePath = staged.file.absolutePath,
                        sourceLabel = staged.displayName,
                        isExternal = false,
                        type = normalizedType,
                        codec = t.codec.ifBlank { t.properties.codecId.ifBlank { normalizedType.uppercase() } },
                        codecId = t.properties.codecId,
                        name = t.properties.trackName.orEmpty(),
                        language = t.properties.language.ifBlank { "und" },
                        languageIetf = t.properties.languageIetf.orEmpty(),
                        selectedForMux = true,
                        defaultTrack = t.properties.defaultTrack,
                        forcedTrack = t.properties.forcedTrack,
                        trackEnabledFlag = t.properties.enabledTrack,
                        commentaryFlag = t.properties.flagCommentary,
                        hearingImpairedFlag = t.properties.flagHearingImpaired,
                        originalFlag = t.properties.flagOriginal,
                        visualImpairedFlag = t.properties.flagVisualImpaired,
                        textDescriptionsFlag = t.properties.flagTextDescriptions,
                        pixelDimensions = t.properties.pixelDimensions,
                        displayDimensions = t.properties.displayDimensions ?: t.properties.pixelDimensions,
                        stereoMode = t.properties.stereoMode,
                        audioChannels = t.properties.audioChannels,
                        audioSamplingFrequency = t.properties.audioSamplingFrequency?.toInt(),
                        sizeBytes = resolvedSize,
                        isSizeEstimated = isEst
                    )
                }

                val attachmentBytesTotal = info.attachments.sumOf { it.size.coerceAtLeast(0L) }
                val (tracks, hadImplausibleTagSizes) = sanitizeTrackSizesAgainstFile(
                    tracks = rawTracks,
                    fileSizeBytes = staged.sizeBytes,
                    attachmentsBytes = attachmentBytesTotal
                )

                val attachments = info.attachments.map { a ->
                    EditableAttachment(
                        id = a.id,
                        fileName = a.fileName.ifBlank { "attachment_${a.id}" },
                        contentType = a.contentType,
                        description = a.description,
                        sizeBytes = a.size
                    )
                }

                val tagsCount = info.globalTags.sumOf { it.numEntries }
                val chCount = info.chapters.sumOf { it.numEntries }

                val segTitleVal = info.container.properties.title.orEmpty()
                val dateUtcVal = MkvCommandBuilder.sanitizeIsoDate(info.container.properties.dateUtc)
                    ?: info.container.properties.dateUtc.orEmpty()
                val segUidVal = info.container.properties.segmentUid.orEmpty()
                val prevUidVal = info.container.properties.prevSegmentUid.orEmpty()
                val nextUidVal = info.container.properties.nextSegmentUid.orEmpty()
                val origHeadersMap = tracks.associate { tr -> tr.id to snapshotTrack(tr) }

                _uiState.update {
                    it.copy(
                        activeFilePath = staged.file.absolutePath,
                        activeFileUri = uri.toString(),
                        isDirectFilePath = staged.isDirectPath,
                        hasAllFilesAccess = storage.hasAllFilesAccess(),
                        coverPreviewPath = null,
                        activeFileName = staged.displayName,
                        containerType = cType,
                        isMatroskaContainer = isMkv,
                        fileSizeBytes = staged.sizeBytes,
                        availableStorageBytes = storage.getAvailableOutputSpaceBytes(),
                        segmentTitle = segTitleVal,
                        dateUtc = dateUtcVal,
                        segmentUid = segUidVal,
                        prevSegmentUid = prevUidVal,
                        nextSegmentUid = nextUidVal,
                        originalSegmentTitle = segTitleVal,
                        originalDateUtc = dateUtcVal,
                        originalSegmentUid = segUidVal,
                        originalPrevSegmentUid = prevUidVal,
                        originalNextSegmentUid = nextUidVal,
                        originalTrackHeaders = origHeadersMap,
                        propEditAttachmentOps = emptyList(),
                        trackStatsAction = TrackStatsAction.NONE,
                        globalTagFields = GlobalTagFields(),
                        originalGlobalTagFields = GlobalTagFields(),
                        outputFileName = "${baseName}_muxed.mkv",
                        muxingApp = info.container.properties.muxingApplication.orEmpty(),
                        writingApp = info.container.properties.writingApplication.orEmpty(),
                        durationSeconds = durSec,
                        globalTagsCount = tagsCount,
                        sourceChapterCount = chCount,
                        tracks = tracks,
                        appendedFiles = emptyList(),
                        attachments = attachments,
                        chapters = emptyList(),
                        chaptersModified = false,
                        deleteAttachmentIds = emptySet(),
                        removeChaptersOnPropEdit = false,
                        removeTagsOnPropEdit = false,
                        rawIdentifyJson = identified.rawJson,
                        ebmlTreeDump = if (isMkv) "Loading EBML header tree..." else "EBML tree is only available for Matroska / WebM containers (current: $cType).",
                        isLoadingFile = false,
                        loadProgress = null,
                        errorMessage = null,
                        statusMessage = null
                    )
                }

                recordRecentFile(uri.toString(), staged.displayName, staged.sizeBytes, cType)

                // Prune any orphaned staging files from previously loaded containers
                launch {
                    val s = _uiState.value
                    val protectedPaths = activeProtectedPaths(s)
                    val deletableOutputs = deletableJobOutputPaths(s)
                    val (avail, cacheBytes) = withContext(Dispatchers.IO) {
                        storage.clearUnnecessaryCaches(protectedPaths, emptySet())
                        storage.getAvailableOutputSpaceBytes() to storage.getCacheUsageBytes(protectedPaths, deletableOutputs)
                    }
                    _uiState.update { it.copy(availableStorageBytes = avail, cacheUsageBytes = cacheBytes) }
                }

                // Auto-measure exact stream sizes when instant (MP4 stsz), file <= 256 MB,
                // or header tags contained implausible sizes (e.g. stale BPS/NUMBER_OF_BYTES from a re-encode).
                val canAutoScanSizes = !isMkv || hadImplausibleTagSizes || staged.sizeBytes <= 256L * 1024L * 1024L
                if (canAutoScanSizes && tracks.any { it.sizeBytes == null || it.isSizeEstimated }) {
                    calculateTrackSizesForSource(
                        sourcePath = staged.file.absolutePath,
                        isMatroskaHint = isMkv,
                        silent = true
                    )
                }

                // Load EBML tree, embedded cover preview, and existing chapters asynchronously
                if (isMkv) {
                    val embeddedCover = attachments.firstOrNull { att ->
                        att.contentType.startsWith("image/", ignoreCase = true) ||
                            att.fileName.startsWith("cover.", ignoreCase = true)
                    }
                    if (embeddedCover != null) {
                        launch {
                            val previewFile = File(storage.stagingDir, "cover_preview_${System.currentTimeMillis()}_${embeddedCover.id}.img")
                            runner.extractAttachmentToFile(staged.file.absolutePath, embeddedCover.id, previewFile)
                                .onSuccess { extracted ->
                                    _uiState.update { s ->
                                        if (s.activeFilePath == staged.file.absolutePath && s.coverPreviewPath == null) {
                                            s.copy(coverPreviewPath = extracted.absolutePath)
                                        } else s
                                    }
                                }
                        }
                    }
                    launch {
                        val ebml = runner.inspectEbmlTree(staged.file.absolutePath, maxLines = 140)
                            .getOrElse { "mkvinfo preview unavailable: ${it.message}" }
                        _uiState.update { it.copy(ebmlTreeDump = ebml) }
                    }
                    if (chCount > 0) {
                        launch {
                            val chFile = File(storage.stagingDir, "loaded_chapters_${System.currentTimeMillis()}.xml")
                            val xml = runner.extractChaptersXml(staged.file.absolutePath, chFile)
                                .getOrDefault("")
                            val parsedChapters = MkvCommandBuilder.parseChaptersXml(xml)
                            if (parsedChapters.isNotEmpty()) {
                                _uiState.update { s ->
                                    if (!s.chaptersModified && s.activeFilePath == staged.file.absolutePath) {
                                        s.copy(chapters = parsedChapters)
                                    } else s
                                }
                            }
                        }
                    }
                    if (tagsCount > 0) {
                        launch {
                            val tagFile = File(storage.stagingDir, "loaded_tags_${System.currentTimeMillis()}.xml")
                            val xml = runner.extractGlobalTagsXml(staged.file.absolutePath, tagFile)
                                .getOrDefault("")
                            val parsedTags = MkvCommandBuilder.parseGlobalTagsXml(xml)
                            if (parsedTags.hasAnyContent()) {
                                _uiState.update { s ->
                                    if (s.activeFilePath == staged.file.absolutePath && s.globalTagFields == s.originalGlobalTagFields) {
                                        s.copy(
                                            globalTagFields = parsedTags,
                                            originalGlobalTagFields = parsedTags
                                        )
                                    } else s
                                }
                            }
                        }
                    }
                }
                stagedPath?.let { inFlightProtectedPaths.remove(it) }
            }.onFailure { err ->
                stagedPath?.let { inFlightProtectedPaths.remove(it) }
                if (err is CancellationException) return@onFailure
                _uiState.update {
                    it.copy(
                        isLoadingFile = false,
                        loadProgress = null,
                        statusMessage = null,
                        errorMessage = err.message ?: "Failed to open Matroska file"
                    )
                }
            }
        }
    }

    fun addExternalTrack(uri: Uri, preferredType: String? = null) {
        viewModelScope.launch {
            val meta = storage.queryMeta(uri)
            _uiState.update {
                it.copy(
                    isLoadingFile = true,
                    loadProgress = 0,
                    errorMessage = null,
                    statusMessage = "Adding ${meta.displayName}..."
                )
            }
            runCatching {
                val staged = storage.stageInputUri(
                    uri = uri,
                    isPrimaryContainer = false,
                    onProgress = { pct -> _uiState.update { it.copy(loadProgress = pct) } }
                )

                val ext = staged.displayName.substringAfterLast('.', "").lowercase()
                val probed = runner.identifyContainer(staged.file.absolutePath).getOrNull()?.parsed
                val probedTracks = probed?.tracks.orEmpty()

                val baseNextId = (_uiState.value.tracks.maxOfOrNull { it.id } ?: -1) + 1
                val addedTracks = mutableListOf<EditableTrack>()

                if (probedTracks.isNotEmpty()) {
                    // Normalize every probed track so EAC3 / AC3 / DTS / FLAC are ALWAYS "audio"
                    val normalizedPairs = probedTracks.map { t ->
                        val normType = MkvCommandBuilder.normalizeTrackType(
                            probedType = t.type,
                            codec = t.codec,
                            codecId = t.properties.codecId,
                            extension = ext,
                            preferredType = preferredType
                        )
                        t to normType
                    }
                    // If user clicked + Audio or + Subtitle on a multi-track container, prefer matching tracks
                    val selectedPairs = if (preferredType != null && normalizedPairs.size > 1) {
                        normalizedPairs.filter { it.second == preferredType }.ifEmpty { normalizedPairs }
                    } else {
                        normalizedPairs
                    }

                    val extDurSec = ((probed?.container?.properties?.duration ?: 0.0) / 1_000_000_000.0).toLong()
                    selectedPairs.forEachIndexed { offset, (t, normType) ->
                        val (fallbackCodec, fallbackCodecId) = MkvCommandBuilder.inferCodecLabel(ext)
                        val (tagSize, tagEst) = resolveInitialTrackSize(t.properties, extDurSec)
                        val finalSize = when {
                            tagSize != null -> tagSize
                            probedTracks.size == 1 && staged.sizeBytes > 0L -> staged.sizeBytes
                            else -> null
                        }
                        addedTracks += EditableTrack(
                            id = baseNextId + offset,
                            sourceTrackId = t.id,
                            trackNumber = t.properties.number ?: (offset + 1),
                            sourcePath = staged.file.absolutePath,
                            sourceLabel = staged.displayName,
                            isExternal = true,
                            type = normType,
                            codec = t.codec.ifBlank { fallbackCodec },
                            codecId = t.properties.codecId.ifBlank { fallbackCodecId },
                            name = t.properties.trackName?.ifBlank { null }
                                ?: staged.displayName.substringBeforeLast('.'),
                            language = t.properties.language.ifBlank { "und" },
                            selectedForMux = true,
                            defaultTrack = false,
                            forcedTrack = t.properties.forcedTrack,
                            trackEnabledFlag = true,
                            commentaryFlag = t.properties.flagCommentary,
                            hearingImpairedFlag = t.properties.flagHearingImpaired,
                            pixelDimensions = t.properties.pixelDimensions,
                            displayDimensions = t.properties.displayDimensions ?: t.properties.pixelDimensions,
                            audioChannels = t.properties.audioChannels,
                            audioSamplingFrequency = t.properties.audioSamplingFrequency?.toInt(),
                            sizeBytes = finalSize,
                            isSizeEstimated = if (tagSize != null) tagEst else false
                        )
                    }
                } else {
                    val normType = MkvCommandBuilder.normalizeTrackType(
                        probedType = null,
                        codec = null,
                        codecId = null,
                        extension = ext,
                        preferredType = preferredType
                    )
                    val (codecLabel, codecId) = MkvCommandBuilder.inferCodecLabel(ext)
                    addedTracks += EditableTrack(
                        id = baseNextId,
                        sourceTrackId = 0,
                        trackNumber = 1,
                        sourcePath = staged.file.absolutePath,
                        sourceLabel = staged.displayName,
                        isExternal = true,
                        type = normType,
                        codec = codecLabel,
                        codecId = codecId,
                        name = staged.displayName.substringBeforeLast('.'),
                        language = "eng",
                        selectedForMux = true,
                        sizeBytes = staged.sizeBytes.takeIf { it > 0L },
                        isSizeEstimated = false
                    )
                }

                _uiState.update {
                    it.copy(
                        tracks = it.tracks + addedTracks,
                        isLoadingFile = false,
                        loadProgress = null,
                        statusMessage = "Added ${addedTracks.size} ${addedTracks.first().type} track(s): ${staged.displayName}"
                    )
                }

                // Automatically measure individual stream sizes when fast (non-MKV or <= 150 MB)
                if (addedTracks.any { it.sizeBytes == null || it.isSizeEstimated }) {
                    val extType = probed?.container?.type.orEmpty()
                    val isExtMkv = extType.contains("Matroska", ignoreCase = true) ||
                        extType.contains("WebM", ignoreCase = true) ||
                        ext in setOf("mkv", "mka", "mks", "webm")
                    if (!isExtMkv || staged.sizeBytes <= 150L * 1024L * 1024L) {
                        calculateTrackSizesForSource(
                            sourcePath = staged.file.absolutePath,
                            isMatroskaHint = isExtMkv,
                            silent = true
                        )
                    }
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        isLoadingFile = false,
                        loadProgress = null,
                        errorMessage = "Could not add track: ${err.message}"
                    )
                }
            }
        }
    }

    fun removeTrack(index: Int) {
        _uiState.update { state ->
            if (index !in state.tracks.indices) return@update state
            val list = state.tracks.toMutableList()
            list.removeAt(index)
            state.copy(tracks = list)
        }
    }

    fun removeTrackById(trackId: Int) {
        _uiState.update { state ->
            state.copy(tracks = state.tracks.filterNot { it.id == trackId })
        }
    }

    fun updateTrackById(trackId: Int, transform: (EditableTrack) -> EditableTrack) {
        _uiState.update { state ->
            state.copy(tracks = state.tracks.map { if (it.id == trackId) transform(it) else it })
        }
    }

    fun moveTrackById(trackId: Int, delta: Int) {
        _uiState.update { state ->
            val idx = state.tracks.indexOfFirst { it.id == trackId }
            val target = idx + delta
            if (idx !in state.tracks.indices || target !in state.tracks.indices) return@update state
            val list = state.tracks.toMutableList()
            val item = list.removeAt(idx)
            list.add(target, item)
            state.copy(tracks = list)
        }
    }

    fun reorderTrackById(fromTrackId: Int, toTrackId: Int) {
        if (fromTrackId == toTrackId) return
        _uiState.update { state ->
            val fromIdx = state.tracks.indexOfFirst { it.id == fromTrackId }
            val toIdx = state.tracks.indexOfFirst { it.id == toTrackId }
            if (fromIdx !in state.tracks.indices || toIdx !in state.tracks.indices || fromIdx == toIdx) return@update state
            val list = state.tracks.toMutableList()
            val item = list.removeAt(fromIdx)
            list.add(toIdx, item)
            state.copy(tracks = list)
        }
    }

    fun setTrackOrder(orderedIds: List<Int>) {
        if (orderedIds.isEmpty()) return
        _uiState.update { state ->
            val byId = state.tracks.associateBy { it.id }
            val reordered = orderedIds.mapNotNull { byId[it] }
            val remaining = state.tracks.filterNot { it.id in orderedIds }
            val combined = reordered + remaining
            if (combined.size != state.tracks.size) return@update state
            state.copy(tracks = combined)
        }
    }

    fun bulkSetTrackSelection(filterType: String?, selected: Boolean) {
        _uiState.update { state ->
            state.copy(
                tracks = state.tracks.map { t ->
                    if (filterType == null || t.type == filterType) {
                        t.copy(selectedForMux = selected)
                    } else t
                }
            )
        }
    }

    fun keepDefaultTracksOnly(filterType: String?) {
        _uiState.update { state ->
            state.copy(
                tracks = state.tracks.map { t ->
                    if (filterType == null || t.type == filterType) {
                        t.copy(selectedForMux = t.defaultTrack || t.type == "video")
                    } else t
                }
            )
        }
    }

    fun appendContainerFile(uri: Uri) {
        viewModelScope.launch {
            val meta = storage.queryMeta(uri)
            _uiState.update {
                it.copy(
                    isLoadingFile = true,
                    loadProgress = 0,
                    errorMessage = null,
                    statusMessage = "Appending ${meta.displayName}..."
                )
            }
            runCatching {
                val staged = storage.stageInputUri(
                    uri = uri,
                    isPrimaryContainer = false,
                    onProgress = { pct -> _uiState.update { it.copy(loadProgress = pct) } }
                )
                val appended = AppendedFile(
                    id = UUID.randomUUID().toString(),
                    path = staged.file.absolutePath,
                    displayName = staged.displayName,
                    sizeBytes = staged.sizeBytes
                )
                _uiState.update {
                    it.copy(
                        appendedFiles = it.appendedFiles + appended,
                        availableStorageBytes = storage.getAvailableOutputSpaceBytes(),
                        isLoadingFile = false,
                        loadProgress = null,
                        statusMessage = "Appended part: ${staged.displayName}"
                    )
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        isLoadingFile = false,
                        loadProgress = null,
                        errorMessage = "Could not append file: ${err.message}"
                    )
                }
            }
        }
    }

    fun removeAppendedFile(id: String) {
        _uiState.update { state ->
            state.copy(appendedFiles = state.appendedFiles.filterNot { it.id == id })
        }
    }

    fun moveAppendedFile(index: Int, delta: Int) {
        _uiState.update { state ->
            val target = index + delta
            if (index !in state.appendedFiles.indices || target !in state.appendedFiles.indices) return@update state
            val list = state.appendedFiles.toMutableList()
            val item = list.removeAt(index)
            list.add(target, item)
            state.copy(appendedFiles = list)
        }
    }

    fun reorderAppendedFile(fromId: String, toId: String) {
        if (fromId == toId) return
        _uiState.update { state ->
            val fromIdx = state.appendedFiles.indexOfFirst { it.id == fromId }
            val toIdx = state.appendedFiles.indexOfFirst { it.id == toId }
            if (fromIdx !in state.appendedFiles.indices || toIdx !in state.appendedFiles.indices || fromIdx == toIdx) return@update state
            val list = state.appendedFiles.toMutableList()
            val item = list.removeAt(fromIdx)
            list.add(toIdx, item)
            state.copy(appendedFiles = list)
        }
    }

    fun addExternalAttachment(uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val nextId = (_uiState.value.attachments.maxOfOrNull { it.id } ?: 0) + 1
                val mime = when (staged.displayName.substringAfterLast('.', "").lowercase()) {
                    "ttf" -> "application/x-truetype-font"
                    "otf" -> "application/vnd.ms-opentype"
                    "woff" -> "font/woff"
                    "woff2" -> "font/woff2"
                    "jpg", "jpeg" -> "image/jpeg"
                    "png" -> "image/png"
                    "webp" -> "image/webp"
                    else -> "application/octet-stream"
                }
                val newAtt = EditableAttachment(
                    id = nextId,
                    fileName = staged.displayName,
                    contentType = mime,
                    description = "External attachment",
                    sizeBytes = staged.sizeBytes,
                    localPath = staged.file.absolutePath,
                    isExternal = true
                )
                _uiState.update {
                    it.copy(
                        attachments = it.attachments + newAtt,
                        statusMessage = "Attached ${staged.displayName}"
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not attach file: ${err.message}") }
            }
        }
    }

    fun addCoverArt(uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val rawExt = staged.displayName.substringAfterLast('.', "").lowercase()
                val (canonicalExt, mime) = when (rawExt) {
                    "png" -> "png" to "image/png"
                    "webp" -> "webp" to "image/webp"
                    else -> "jpg" to "image/jpeg"
                }
                val coverName = "cover.$canonicalExt"
                val nextId = (_uiState.value.attachments.maxOfOrNull { it.id } ?: 0) + 1
                val coverAtt = EditableAttachment(
                    id = nextId,
                    fileName = coverName,
                    contentType = mime,
                    description = "Cover Art",
                    sizeBytes = staged.sizeBytes,
                    localPath = staged.file.absolutePath,
                    enabled = true,
                    isExternal = true
                )
                _uiState.update { state ->
                    val withoutOldExternalCover = state.attachments.filterNot {
                        it.isExternal && it.fileName.startsWith("cover.", ignoreCase = true)
                    }
                    state.copy(
                        attachments = listOf(coverAtt) + withoutOldExternalCover,
                        coverPreviewPath = staged.file.absolutePath,
                        statusMessage = "Added cover art: $coverName"
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not attach cover art: ${err.message}") }
            }
        }
    }

    fun removeAttachment(id: Int) {
        _uiState.update { state ->
            val removed = state.attachments.firstOrNull { it.id == id }
            val nextAttachments = state.attachments.filterNot { it.id == id }
            val nextPreview = if (removed?.localPath != null && removed.localPath == state.coverPreviewPath) {
                nextAttachments.firstOrNull {
                    it.localPath != null && (it.contentType.startsWith("image/", true) || it.fileName.startsWith("cover.", true))
                }?.localPath
            } else {
                state.coverPreviewPath
            }
            state.copy(attachments = nextAttachments, coverPreviewPath = nextPreview)
        }
        viewModelScope.launch {
            val s = _uiState.value
            val protectedPaths = activeProtectedPaths(s)
            val deletableOutputs = deletableJobOutputPaths(s)
            val (avail, cacheBytes) = withContext(Dispatchers.IO) {
                storage.clearUnnecessaryCaches(protectedPaths, emptySet())
                storage.getAvailableOutputSpaceBytes() to storage.getCacheUsageBytes(protectedPaths, deletableOutputs)
            }
            _uiState.update { it.copy(availableStorageBytes = avail, cacheUsageBytes = cacheBytes) }
        }
    }

    fun toggleAttachment(id: Int) {
        _uiState.update { state ->
            state.copy(
                attachments = state.attachments.map { a ->
                    if (a.id == id) a.copy(enabled = !a.enabled) else a
                }
            )
        }
    }

    fun toggleDeleteAttachmentOnPropEdit(id: Int) {
        _uiState.update { state ->
            val next = if (id in state.deleteAttachmentIds) {
                state.deleteAttachmentIds - id
            } else {
                state.deleteAttachmentIds + id
            }
            state.copy(deleteAttachmentIds = next)
        }
    }

    fun toggleRemoveChaptersOnPropEdit() =
        _uiState.update { it.copy(removeChaptersOnPropEdit = !it.removeChaptersOnPropEdit) }

    fun toggleRemoveTagsOnPropEdit() =
        _uiState.update { it.copy(removeTagsOnPropEdit = !it.removeTagsOnPropEdit) }

    fun updateSegmentTitle(title: String) = _uiState.update { it.copy(segmentTitle = title) }
    fun updateDateUtc(dateUtc: String) = _uiState.update { it.copy(dateUtc = dateUtc) }
    fun updateOutputFileName(name: String) = _uiState.update { it.copy(outputFileName = name) }
    fun updateSplitConfig(split: SplitConfig) = _uiState.update { it.copy(splitConfig = split) }

    fun updateTrack(index: Int, transform: (EditableTrack) -> EditableTrack) {
        _uiState.update { state ->
            val list = state.tracks.toMutableList()
            if (index in list.indices) list[index] = transform(list[index])
            state.copy(tracks = list)
        }
    }

    fun moveTrack(index: Int, delta: Int) {
        _uiState.update { state ->
            val target = index + delta
            if (index !in state.tracks.indices || target !in state.tracks.indices) return@update state
            val list = state.tracks.toMutableList()
            val item = list.removeAt(index)
            list.add(target, item)
            state.copy(tracks = list)
        }
    }

    private fun sanitizeTrackSizesAgainstFile(
        tracks: List<EditableTrack>,
        fileSizeBytes: Long,
        attachmentsBytes: Long = 0L
    ): Pair<List<EditableTrack>, Boolean> {
        if (fileSizeBytes <= 0L || tracks.isEmpty()) return tracks to false
        val maxPlausible = (fileSizeBytes - attachmentsBytes.coerceAtLeast(0L))
            .coerceAtLeast(fileSizeBytes / 2L)
            .coerceAtLeast(1L) * 105L / 100L
        val totalKnown = tracks.sumOf { (it.sizeBytes ?: 0L).coerceAtLeast(0L) }
        val anyTooBig = tracks.any { (it.sizeBytes ?: 0L) > maxPlausible }
        if (!anyTooBig && totalKnown <= maxPlausible) return tracks to false

        var sanitized = tracks.map { t ->
            val sz = t.sizeBytes ?: 0L
            when {
                sz > maxPlausible -> t.copy(sizeBytes = null, isSizeEstimated = false)
                sz > 0L && totalKnown > maxPlausible -> t.copy(isSizeEstimated = true)
                else -> t
            }
        }
        // If only 1 track was cleared and the remaining known sizes fit inside the file, show a sane residual estimate immediately
        val unknown = sanitized.filter { it.sizeBytes == null || it.sizeBytes <= 0L }
        if (unknown.size == 1) {
            val knownSum = sanitized.sumOf { (it.sizeBytes ?: 0L).coerceAtLeast(0L) }
            val remainder = fileSizeBytes - knownSum - attachmentsBytes.coerceAtLeast(0L)
            if (remainder > 0L) {
                val missingId = unknown.first().id
                sanitized = sanitized.map { t ->
                    if (t.id == missingId) t.copy(sizeBytes = remainder, isSizeEstimated = true) else t
                }
            }
        }
        return sanitized to true
    }

    private fun resolveInitialTrackSize(
        props: MkvTrackProperties,
        containerDurationSec: Long
    ): Pair<Long?, Boolean> {
        val exactBytes = props.tagNumberOfBytes?.content?.trim()?.toLongOrNull()
        if (exactBytes != null && exactBytes > 0L) {
            return exactBytes to false
        }
        val bps = props.tagBps?.content?.trim()?.toLongOrNull()
        if (bps != null && bps > 0L) {
            val durSec = parseTagDurationSec(props.tagDuration?.content) ?: containerDurationSec
            if (durSec > 0L) {
                return ((bps * durSec) / 8L) to true
            }
        }
        return null to false
    }

    private fun parseTagDurationSec(raw: String?): Long? {
        val s = raw?.trim().orEmpty()
        if (s.isEmpty()) return null
        val parts = s.substringBefore('.').split(':')
        if (parts.size != 3) return null
        val h = parts[0].toLongOrNull() ?: return null
        val m = parts[1].toLongOrNull() ?: return null
        val sec = parts[2].toLongOrNull() ?: return null
        return (h * 3600L + m * 60L + sec).takeIf { it > 0L }
    }

    fun calculateTrackSize(trackId: Int) {
        val state = _uiState.value
        val target = state.tracks.firstOrNull { it.id == trackId } ?: return
        if (target.isCalculatingSize) return
        val isMkv = (!target.isExternal && state.isMatroskaContainer) ||
            target.sourceLabel.substringAfterLast('.', "").lowercase() in setOf("mkv", "mka", "mks", "webm")
        calculateTrackSizesForSource(
            sourcePath = target.sourcePath,
            isMatroskaHint = isMkv,
            silent = false
        )
    }

    private fun calculateTrackSizesForSource(
        sourcePath: String,
        isMatroskaHint: Boolean,
        silent: Boolean
    ) {
        val state = _uiState.value
        val sourceTracks = state.tracks.filter { it.sourcePath == sourcePath }
        if (sourceTracks.isEmpty()) return
        if (sourceTracks.any { it.isCalculatingSize }) return

        // Instant fast path for single-track files (raw audio/subtitles or single-stream containers)
        if (sourceTracks.size == 1) {
            val len = File(sourcePath).length()
            if (len > 0L) {
                _uiState.update { s ->
                    s.copy(
                        tracks = s.tracks.map { t ->
                            if (t.sourcePath == sourcePath) {
                                t.copy(sizeBytes = len, isSizeEstimated = false, isCalculatingSize = false)
                            } else t
                        }
                    )
                }
                return
            }
        }

        _uiState.update { s ->
            s.copy(
                tracks = s.tracks.map { t ->
                    if (t.sourcePath == sourcePath && (t.sizeBytes == null || t.isSizeEstimated)) {
                        t.copy(isCalculatingSize = true)
                    } else t
                }
            )
        }

        viewModelScope.launch {
            val result = runner.calculateTrackSizes(sourcePath, isMatroskaHint)
            result.onSuccess { scan ->
                _uiState.update { s ->
                    val sameSource = s.tracks.filter { it.sourcePath == sourcePath }
                    val orderIdxById = HashMap<Int, Int>()
                    val typeIdxById = HashMap<Int, Int>()
                    val typeCounters = HashMap<String, Int>()
                    sameSource.forEachIndexed { idx, tr ->
                        orderIdxById[tr.id] = idx
                        val tIdx = typeCounters[tr.type] ?: 0
                        typeIdxById[tr.id] = tIdx
                        typeCounters[tr.type] = tIdx + 1
                    }

                    // Apply scanned sizes from mkvinfo -s / MP4 stsz / Android MediaExtractor
                    var updatedTracks = s.tracks.map { t ->
                        if (t.sourcePath != sourcePath) return@map t
                        val orderIdx = orderIdxById[t.id] ?: -1
                        val typeIdx = typeIdxById[t.id] ?: -1
                        val measured = scan.byTrackNumber[t.trackNumber]?.takeIf { it > 0L }
                            ?: scan.byTrackNumber[t.sourceTrackId]?.takeIf { it > 0L }
                            ?: scan.byTrackNumber[t.sourceTrackId + 1]?.takeIf { it > 0L }
                            ?: scan.byTypeOrder[t.type]?.getOrNull(typeIdx)?.takeIf { it > 0L }
                            ?: scan.byOrder.getOrNull(orderIdx)?.takeIf { it > 0L }

                        if (measured != null) {
                            t.copy(
                                sizeBytes = measured,
                                isSizeEstimated = scan.isEstimated,
                                isCalculatingSize = false
                            )
                        } else {
                            t.copy(isCalculatingSize = false)
                        }
                    }

                    // Residual fallback: if only 1 track in this file still lacks a size, compute remainder
                    val updatedSource = updatedTracks.filter { it.sourcePath == sourcePath }
                    val fileLen = File(sourcePath).length()
                    val attSum = if (sourcePath == s.activeFilePath) {
                        s.attachments.filterNot { it.isExternal }.sumOf { it.sizeBytes.coerceAtLeast(0L) }
                    } else 0L
                    val unknownTracks = updatedSource.filter { it.sizeBytes == null || it.sizeBytes <= 0L }
                    if (unknownTracks.size == 1) {
                        val knownSum = updatedSource.sumOf { (it.sizeBytes ?: 0L).coerceAtLeast(0L) }
                        val remainder = fileLen - knownSum - attSum
                        if (remainder > 0L) {
                            val missingId = unknownTracks.first().id
                            updatedTracks = updatedTracks.map { t ->
                                if (t.id == missingId) {
                                    t.copy(sizeBytes = remainder, isSizeEstimated = true, isCalculatingSize = false)
                                } else t
                            }
                        }
                    }

                    // Final guard: ensure no stale tag size survives if it exceeds the actual file size on disk
                    val sanitizedSource = sanitizeTrackSizesAgainstFile(
                        tracks = updatedTracks.filter { it.sourcePath == sourcePath },
                        fileSizeBytes = fileLen,
                        attachmentsBytes = attSum
                    ).first.associateBy { it.id }
                    updatedTracks = updatedTracks.map { t ->
                        if (t.sourcePath == sourcePath) sanitizedSource[t.id] ?: t else t
                    }

                    s.copy(tracks = updatedTracks)
                }
            }.onFailure { err ->
                _uiState.update { s ->
                    s.copy(
                        tracks = s.tracks.map { t ->
                            if (t.sourcePath == sourcePath) t.copy(isCalculatingSize = false) else t
                        },
                        errorMessage = if (silent) s.errorMessage else "Track size scan failed: ${err.message ?: "Unknown error"}"
                    )
                }
            }
        }
    }

    private fun nextUniqueChapterUid(existing: List<EditableChapter>): Long {
        val used = existing.mapTo(HashSet()) { it.uid }
        var uid = chapterUidCounter.incrementAndGet()
        while (uid in used) {
            uid = chapterUidCounter.incrementAndGet()
        }
        return uid
    }

    fun addChapter(title: String, startTime: String, endTime: String, language: String = "eng"): Boolean {
        val cleanStart = startTime.trim().ifBlank { "00:00:00.000" }
        val cleanEnd = endTime.trim().ifBlank { cleanStart }
        if (!MkvCommandBuilder.isValidChapterTimestamp(cleanStart) || !MkvCommandBuilder.isValidChapterTimestamp(cleanEnd)) {
            _uiState.update {
                it.copy(errorMessage = "Invalid chapter timestamp format. Use HH:MM:SS.mmm (e.g. 00:05:30.000).")
            }
            return false
        }
        _uiState.update { state ->
            val nextUid = nextUniqueChapterUid(state.chapters)
            state.copy(
                chapters = state.chapters + EditableChapter(
                    uid = nextUid,
                    startTime = cleanStart,
                    endTime = cleanEnd,
                    title = title.ifBlank { "Chapter ${state.chapters.size + 1}" },
                    language = language.ifBlank { "eng" }
                ),
                chaptersModified = true,
                errorMessage = null
            )
        }
        return true
    }

    fun removeChapter(uid: Long) {
        _uiState.update { state ->
            state.copy(
                chapters = state.chapters.filterNot { it.uid == uid },
                chaptersModified = true
            )
        }
    }

    fun importChaptersFile(uri: Uri) {
        viewModelScope.launch {
            val meta = storage.queryMeta(uri)
            runCatching {
                val content = storage.readTextFromUri(uri)
                val parsed = MkvCommandBuilder.parseChaptersAuto(content)
                if (parsed.isEmpty()) {
                    _uiState.update {
                        it.copy(errorMessage = "No valid Matroska XML or OGM chapters found in ${meta.displayName}.")
                    }
                } else {
                    _uiState.update {
                        it.copy(
                            chapters = parsed,
                            chaptersModified = true,
                            errorMessage = null,
                            statusMessage = "Imported ${parsed.size} chapter(s) from ${meta.displayName}"
                        )
                    }
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(errorMessage = "Chapter import failed: ${err.message ?: "Could not read file"}")
                }
            }
        }
    }

    fun exportOutputToFolder(jobId: String, outputPath: String, treeUri: Uri) {
        viewModelScope.launch {
            updateJob(jobId) {
                it.copy(
                    saveStatus = JobSaveStatus.SAVING,
                    saveProgress = 0,
                    saveEtaSeconds = null,
                    saveStageLabel = "Preparing destination folder...",
                    saveIndeterminate = true
                )
            }
            runCatching {
                val count = storage.exportToTreeUri(
                    sourcePath = outputPath,
                    treeUri = treeUri,
                    onProgress = { pct, etaSec, stageLabel, indeterminate ->
                        updateJob(jobId) {
                            it.copy(
                                saveStatus = JobSaveStatus.SAVING,
                                saveProgress = pct,
                                saveEtaSeconds = etaSec,
                                saveStageLabel = stageLabel,
                                saveIndeterminate = indeterminate
                            )
                        }
                    }
                )
                if (count > 0) {
                    updateJob(jobId) {
                        it.copy(
                            saveStatus = JobSaveStatus.SAVING,
                            saveProgress = 98,
                            saveEtaSeconds = null,
                            saveStageLabel = "Cleaning temp output...",
                            saveIndeterminate = true
                        )
                    }
                    // Free the internal staging output copy once safely saved to the user's device folder
                    val protectedNow = activeProtectedPaths(_uiState.value)
                    withContext(Dispatchers.IO) {
                        storage.deleteSavedOutputIfInternal(outputPath, protectedNow)
                    }
                    updateJob(jobId) {
                        it.copy(
                            saveStatus = JobSaveStatus.SAVED,
                            saveProgress = 100,
                            saveEtaSeconds = null,
                            saveStageLabel = "Saved",
                            saveIndeterminate = false,
                            savedCount = count
                        )
                    }
                    refreshAvailableStorage()
                } else {
                    updateJob(jobId) {
                        it.copy(
                            saveStatus = JobSaveStatus.FAILED,
                            saveProgress = 0,
                            saveEtaSeconds = null,
                            saveStageLabel = "",
                            saveIndeterminate = false
                        )
                    }
                    _uiState.update {
                        it.copy(errorMessage = "No output files were found to save.")
                    }
                }
            }.onFailure { err ->
                updateJob(jobId) {
                    it.copy(
                        saveStatus = JobSaveStatus.FAILED,
                        saveProgress = 0,
                        saveEtaSeconds = null,
                        saveStageLabel = "",
                        saveIndeterminate = false
                    )
                }
                _uiState.update { it.copy(errorMessage = "Save failed: ${err.message}") }
            }
        }
    }

    fun importChaptersFromText(rawText: String) {
        val parsed = MkvCommandBuilder.parseYoutubeTimestamps(rawText, _uiState.value.durationSeconds)
            .ifEmpty { MkvCommandBuilder.parseChaptersAuto(rawText) }
        if (parsed.isEmpty()) {
            _uiState.update {
                it.copy(errorMessage = "No valid timestamps found. Use lines like 00:00 Intro or 01:24:10 Credits.")
            }
            return
        }
        _uiState.update {
            it.copy(
                chapters = parsed,
                chaptersModified = true,
                errorMessage = null
            )
        }
    }

    fun addPropEditCoverArt(uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val rawExt = staged.displayName.substringAfterLast('.', "").lowercase()
                val (canonicalExt, mime) = when (rawExt) {
                    "png" -> "png" to "image/png"
                    "webp" -> "webp" to "image/webp"
                    else -> "jpg" to "image/jpeg"
                }
                val coverName = "cover.$canonicalExt"
                val existingCover = _uiState.value.attachments.firstOrNull {
                    !it.isExternal && (it.fileName.startsWith("cover.", ignoreCase = true) ||
                        it.contentType.startsWith("image/", ignoreCase = true))
                }
                val op = if (existingCover != null) {
                    PropEditAttachmentOp(
                        opId = UUID.randomUUID().toString(),
                        type = PropEditAttachmentOpType.REPLACE,
                        targetAttachmentId = existingCover.id,
                        fileName = coverName,
                        mimeType = mime,
                        description = "Cover Art",
                        localPath = staged.file.absolutePath,
                        sizeBytes = staged.sizeBytes
                    )
                } else {
                    PropEditAttachmentOp(
                        opId = UUID.randomUUID().toString(),
                        type = PropEditAttachmentOpType.ADD,
                        fileName = coverName,
                        mimeType = mime,
                        description = "Cover Art",
                        localPath = staged.file.absolutePath,
                        sizeBytes = staged.sizeBytes
                    )
                }
                _uiState.update { s ->
                    val filtered = s.propEditAttachmentOps.filterNot {
                        it.fileName.startsWith("cover.", ignoreCase = true) ||
                            (existingCover != null && it.targetAttachmentId == existingCover.id)
                    }
                    s.copy(
                        propEditAttachmentOps = listOf(op) + filtered,
                        deleteAttachmentIds = if (existingCover != null) s.deleteAttachmentIds - existingCover.id else s.deleteAttachmentIds,
                        coverPreviewPath = staged.file.absolutePath,
                        errorMessage = null
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not queue in-place cover: ${err.message}") }
            }
        }
    }

    fun addPropEditAttachment(uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val mime = when (staged.displayName.substringAfterLast('.', "").lowercase()) {
                    "ttf" -> "application/x-truetype-font"
                    "otf" -> "application/vnd.ms-opentype"
                    "woff" -> "font/woff"
                    "woff2" -> "font/woff2"
                    "jpg", "jpeg" -> "image/jpeg"
                    "png" -> "image/png"
                    "webp" -> "image/webp"
                    else -> "application/octet-stream"
                }
                val op = PropEditAttachmentOp(
                    opId = UUID.randomUUID().toString(),
                    type = PropEditAttachmentOpType.ADD,
                    fileName = staged.displayName,
                    mimeType = mime,
                    description = "Added in-place",
                    localPath = staged.file.absolutePath,
                    sizeBytes = staged.sizeBytes
                )
                _uiState.update { s ->
                    s.copy(
                        propEditAttachmentOps = s.propEditAttachmentOps + op,
                        errorMessage = null
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not queue attachment: ${err.message}") }
            }
        }
    }

    fun replacePropEditAttachment(targetAttachmentId: Int, uri: Uri) {
        viewModelScope.launch {
            runCatching {
                val staged = storage.stageInputUri(uri, isPrimaryContainer = false)
                val mime = when (staged.displayName.substringAfterLast('.', "").lowercase()) {
                    "ttf" -> "application/x-truetype-font"
                    "otf" -> "application/vnd.ms-opentype"
                    "jpg", "jpeg" -> "image/jpeg"
                    "png" -> "image/png"
                    "webp" -> "image/webp"
                    else -> "application/octet-stream"
                }
                val op = PropEditAttachmentOp(
                    opId = UUID.randomUUID().toString(),
                    type = PropEditAttachmentOpType.REPLACE,
                    targetAttachmentId = targetAttachmentId,
                    fileName = staged.displayName,
                    mimeType = mime,
                    description = "Replaced in-place",
                    localPath = staged.file.absolutePath,
                    sizeBytes = staged.sizeBytes
                )
                _uiState.update { s ->
                    s.copy(
                        propEditAttachmentOps = s.propEditAttachmentOps.filterNot {
                            it.targetAttachmentId == targetAttachmentId
                        } + op,
                        deleteAttachmentIds = s.deleteAttachmentIds - targetAttachmentId,
                        errorMessage = null
                    )
                }
                refreshAvailableStorage()
            }.onFailure { err ->
                _uiState.update { it.copy(errorMessage = "Could not queue attachment replacement: ${err.message}") }
            }
        }
    }

    fun renamePropEditAttachment(targetAttachmentId: Int, newName: String, newDesc: String) {
        val cleanName = newName.trim()
        if (cleanName.isEmpty()) return
        val op = PropEditAttachmentOp(
            opId = UUID.randomUUID().toString(),
            type = PropEditAttachmentOpType.UPDATE,
            targetAttachmentId = targetAttachmentId,
            fileName = cleanName,
            description = newDesc.trim()
        )
        _uiState.update { s ->
            s.copy(
                propEditAttachmentOps = s.propEditAttachmentOps.filterNot {
                    it.type == PropEditAttachmentOpType.UPDATE && it.targetAttachmentId == targetAttachmentId
                } + op
            )
        }
    }

    fun removePendingPropEditAttachmentOp(opId: String) {
        _uiState.update { s ->
            s.copy(propEditAttachmentOps = s.propEditAttachmentOps.filterNot { it.opId == opId })
        }
    }

    fun buildLiveMuxCommandPreview(state: MkvStudioUiState = _uiState.value): String {
        val outName = state.outputFileName.trim().ifBlank { "output_muxed.mkv" }
        val args = MkvCommandBuilder.buildMuxArgs(
            outputPath = outName,
            primaryFilePath = state.activeFilePath ?: "input.mkv",
            segmentTitle = state.segmentTitle,
            tracks = state.tracks,
            attachments = state.attachments,
            chaptersXmlPath = if (state.chaptersModified && state.chapters.isNotEmpty()) "chapters.xml" else null,
            stripExistingChapters = state.chaptersModified && state.chapters.isEmpty(),
            splitConfig = state.splitConfig,
            appendedFiles = state.appendedFiles,
            webmMode = state.muxWebmMode,
            stripGlobalTags = state.muxStripGlobalTags,
            stripTrackTags = state.muxStripTrackTags,
            generateChaptersOnAppend = state.muxGenerateChaptersOnAppend,
            extraCliArgs = state.customMuxCliArgs
        )
        return "mkvmerge " + args.joinToString(" ") { MkvCommandBuilder.shellQuoteArg(it) }
    }

    fun buildLivePropEditCommandPreview(state: MkvStudioUiState = _uiState.value): String {
        val globalTagsChanged = state.globalTagFields != state.originalGlobalTagFields
        val args = MkvCommandBuilder.buildPropEditArgs(
            inputPath = state.activeFileName,
            segmentTitle = state.segmentTitle,
            originalSegmentTitle = state.originalSegmentTitle,
            dateUtc = state.dateUtc,
            originalDateUtc = state.originalDateUtc,
            segmentUid = state.segmentUid,
            originalSegmentUid = state.originalSegmentUid,
            prevSegmentUid = state.prevSegmentUid,
            originalPrevSegmentUid = state.originalPrevSegmentUid,
            nextSegmentUid = state.nextSegmentUid,
            originalNextSegmentUid = state.originalNextSegmentUid,
            tracks = state.tracks,
            originalTrackHeaders = state.originalTrackHeaders,
            chaptersXmlPath = if (!state.removeChaptersOnPropEdit && state.chaptersModified && state.chapters.isNotEmpty()) "chapters.xml" else null,
            globalTagsXmlPath = if (!state.removeTagsOnPropEdit && globalTagsChanged && state.globalTagFields.hasAnyContent()) "global_tags.xml" else null,
            clearGlobalTags = !state.removeTagsOnPropEdit && globalTagsChanged && !state.globalTagFields.hasAnyContent(),
            removeChapters = state.removeChaptersOnPropEdit,
            removeTags = state.removeTagsOnPropEdit,
            deleteAttachmentIds = state.deleteAttachmentIds.toList(),
            attachmentOps = state.propEditAttachmentOps,
            trackStatsAction = state.trackStatsAction,
            extraCliArgs = state.customPropEditCliArgs
        )
        return "mkvpropedit " + args.joinToString(" ") { MkvCommandBuilder.shellQuoteArg(it) }
    }

    private fun reloadActiveContainerSilently(filePath: String) {
        viewModelScope.launch {
            runCatching {
                val identified = runner.identifyContainer(filePath).getOrThrow()
                val info = identified.parsed
                val durSec = ((info.container.properties.duration ?: 0.0) / 1_000_000_000.0).toLong()
                val cur = _uiState.value
                if (cur.activeFilePath != filePath) return@runCatching
                val extTracks = cur.tracks.filter { it.isExternal }
                val refreshedInternal = info.tracks.mapIndexed { idx, t ->
                    val existing = cur.tracks.firstOrNull { !it.isExternal && it.id == t.id }
                    val normalizedType = MkvCommandBuilder.normalizeTrackType(
                        probedType = t.type,
                        codec = t.codec,
                        codecId = t.properties.codecId,
                        extension = cur.activeFileName.substringAfterLast('.', ""),
                        preferredType = null
                    )
                    val (resolvedSize, isEst) = resolveInitialTrackSize(t.properties, durSec)
                    EditableTrack(
                        id = t.id,
                        sourceTrackId = t.id,
                        trackNumber = t.properties.number ?: (idx + 1),
                        sourcePath = filePath,
                        sourceLabel = cur.activeFileName,
                        isExternal = false,
                        type = normalizedType,
                        codec = t.codec.ifBlank { t.properties.codecId.ifBlank { normalizedType.uppercase() } },
                        codecId = t.properties.codecId,
                        name = t.properties.trackName.orEmpty(),
                        language = t.properties.language.ifBlank { "und" },
                        languageIetf = t.properties.languageIetf.orEmpty(),
                        selectedForMux = existing?.selectedForMux ?: true,
                        defaultTrack = t.properties.defaultTrack,
                        forcedTrack = t.properties.forcedTrack,
                        trackEnabledFlag = t.properties.enabledTrack,
                        commentaryFlag = t.properties.flagCommentary,
                        hearingImpairedFlag = t.properties.flagHearingImpaired,
                        originalFlag = t.properties.flagOriginal,
                        visualImpairedFlag = t.properties.flagVisualImpaired,
                        textDescriptionsFlag = t.properties.flagTextDescriptions,
                        pixelDimensions = t.properties.pixelDimensions,
                        displayDimensions = t.properties.displayDimensions ?: t.properties.pixelDimensions,
                        stereoMode = t.properties.stereoMode,
                        audioChannels = t.properties.audioChannels,
                        audioSamplingFrequency = t.properties.audioSamplingFrequency?.toInt(),
                        sizeBytes = resolvedSize ?: existing?.sizeBytes,
                        isSizeEstimated = if (resolvedSize != null) isEst else (existing?.isSizeEstimated ?: false)
                    )
                }
                val refreshedAttachments = info.attachments.map { a ->
                    EditableAttachment(
                        id = a.id,
                        fileName = a.fileName.ifBlank { "attachment_${a.id}" },
                        contentType = a.contentType,
                        description = a.description,
                        sizeBytes = a.size
                    )
                } + cur.attachments.filter { it.isExternal }
                val segTitleVal = info.container.properties.title.orEmpty()
                val dateUtcVal = MkvCommandBuilder.sanitizeIsoDate(info.container.properties.dateUtc)
                    ?: info.container.properties.dateUtc.orEmpty()
                val segUidVal = info.container.properties.segmentUid.orEmpty()
                val prevUidVal = info.container.properties.prevSegmentUid.orEmpty()
                val nextUidVal = info.container.properties.nextSegmentUid.orEmpty()
                val fLen = withContext(Dispatchers.IO) { File(filePath).length() }
                val effectiveSizeBytes = if (fLen > 0L) fLen else cur.fileSizeBytes
                val refreshedInternalAttachBytes = info.attachments.sumOf { it.size.coerceAtLeast(0L) }
                val (sanitizedInternal, _) = sanitizeTrackSizesAgainstFile(
                    tracks = refreshedInternal,
                    fileSizeBytes = effectiveSizeBytes,
                    attachmentsBytes = refreshedInternalAttachBytes
                )
                val origHeadersMap = sanitizedInternal.associate { tr -> tr.id to snapshotTrack(tr) }
                val refreshedTagsCount = info.globalTags.sumOf { it.numEntries }
                val extractedGlobalTags = if (refreshedTagsCount > 0) {
                    val tagFile = File(storage.stagingDir, "reloaded_tags_${System.currentTimeMillis()}.xml")
                    val xml = runner.extractGlobalTagsXml(filePath, tagFile).getOrDefault("")
                    MkvCommandBuilder.parseGlobalTagsXml(xml)
                } else GlobalTagFields()
                _uiState.update { s ->
                    if (s.activeFilePath != filePath) s else s.copy(
                        fileSizeBytes = if (fLen > 0L) fLen else s.fileSizeBytes,
                        segmentTitle = segTitleVal,
                        dateUtc = dateUtcVal,
                        segmentUid = segUidVal,
                        prevSegmentUid = prevUidVal,
                        nextSegmentUid = nextUidVal,
                        originalSegmentTitle = segTitleVal,
                        originalDateUtc = dateUtcVal,
                        originalSegmentUid = segUidVal,
                        originalPrevSegmentUid = prevUidVal,
                        originalNextSegmentUid = nextUidVal,
                        originalTrackHeaders = origHeadersMap,
                        globalTagsCount = refreshedTagsCount,
                        sourceChapterCount = info.chapters.sumOf { it.numEntries },
                        tracks = sanitizedInternal + extTracks,
                        attachments = refreshedAttachments,
                        propEditAttachmentOps = emptyList(),
                        deleteAttachmentIds = emptySet(),
                        trackStatsAction = TrackStatsAction.NONE,
                        removeChaptersOnPropEdit = false,
                        removeTagsOnPropEdit = false,
                        chaptersModified = false,
                        globalTagFields = if (extractedGlobalTags.hasAnyContent() || refreshedTagsCount == 0) extractedGlobalTags else s.globalTagFields,
                        originalGlobalTagFields = if (extractedGlobalTags.hasAnyContent() || refreshedTagsCount == 0) extractedGlobalTags else s.globalTagFields,
                        rawIdentifyJson = identified.rawJson
                    )
                }
            }
        }
    }

    fun startMuxJob(bypassBatteryGuard: Boolean = false): Boolean {
        return runCatching {
            val state = _uiState.value
            if (state.tracks.none { it.selectedForMux }) return false

            if (!bypassBatteryGuard && state.lowBatteryGuardEnabled) {
                val lowPct = readLowBatteryPercentIfUnplugged()
                if (lowPct != null) {
                    pendingGuardedAction = { startMuxJob(bypassBatteryGuard = true) }
                    _uiState.update {
                        it.copy(
                            lowBatteryWarning = "Battery is at $lowPct% and unplugged. Plug in before heavy muxing or tap Run Anyway."
                        )
                    }
                    return false
                }
            }

            val isSplit = state.splitConfig.mode != SplitMode.NONE
            val shouldOverwrite = state.overwriteOriginal && !isSplit && canOverwriteActiveContainer(state)
            val estimatedBytes = estimateMuxOutputBytes(state)
            val safetyMarginBytes = 32L * 1024L * 1024L
            val requiredBytes = estimatedBytes + safetyMarginBytes

            val rawOutName = state.outputFileName
                .replace('/', '_')
                .replace('\\', '_')
                .trim()
                .ifBlank { "output_muxed.mkv" }
            val defaultExt = if (state.muxWebmMode) ".webm" else ".mkv"
            val finalOutName = if (rawOutName.lowercase().let {
                    it.endsWith(".mkv") || it.endsWith(".mka") || it.endsWith(".mks") || it.endsWith(".webm")
                }
            ) rawOutName else "$rawOutName$defaultExt"

            val directOrigParent = if (shouldOverwrite && state.isDirectFilePath && !state.activeFilePath.isNullOrBlank()) {
                val origFile = File(state.activeFilePath)
                origFile.parentFile?.takeIf {
                    it.exists() && it.canWrite() && !storage.isInsideStagingDir(origFile.absolutePath)
                }
            } else null
            val targetDir = when {
                isSplit -> File(storage.outputDir, "split_${System.currentTimeMillis()}").apply { mkdirs() }
                directOrigParent != null -> directOrigParent
                else -> storage.outputDir.apply { mkdirs() }
            }
            var outFile = if (shouldOverwrite) {
                val safeOrig = state.activeFileName
                    .replace('/', '_')
                    .replace('\\', '_')
                    .trim()
                    .ifBlank { finalOutName }
                File(targetDir, ".tmp_overwrite_${System.currentTimeMillis()}_$safeOrig")
            } else {
                File(targetDir, finalOutName)
            }
            val activeCanonical = state.activeFilePath?.let { runCatching { File(it).canonicalPath }.getOrNull() }
            val outCanonical = runCatching { outFile.canonicalPath }.getOrNull()
            if (activeCanonical != null && outCanonical == activeCanonical) {
                outFile = File(targetDir, "muxed_$finalOutName")
            }

            val exportTarget = if (isSplit) targetDir.absolutePath else outFile.absolutePath
            val jobTitle = when {
                shouldOverwrite && state.appendedFiles.isNotEmpty() ->
                    "Overwrite + Join (${state.appendedFiles.size + 1} parts): ${state.activeFileName}"
                shouldOverwrite ->
                    "Overwrite ${state.activeFileName}"
                state.appendedFiles.isNotEmpty() ->
                    "Mux + Join (${state.appendedFiles.size + 1} parts): ${outFile.name}"
                else ->
                    "Mux ${outFile.name}"
            }
            val overwriteTarget = if (shouldOverwrite) {
                OverwriteTarget(
                    directPath = if (state.isDirectFilePath) state.activeFilePath else null,
                    uriString = state.activeFileUri,
                    stagedPathToSync = if (!state.isDirectFilePath) state.activeFilePath else null,
                    isInPlaceAlready = false
                )
            } else null

            viewModelScope.launch {
                val (availOut, availOverwrite) = withContext(Dispatchers.IO) {
                    val outFree = storage.getAvailableOutputSpaceBytes()
                    val ovFree = if (shouldOverwrite && state.isDirectFilePath && !state.activeFilePath.isNullOrBlank()) {
                        storage.getAvailableSpaceForPath(state.activeFilePath)
                    } else outFree
                    outFree to ovFree
                }
                _uiState.update { it.copy(availableStorageBytes = availOut) }
                if (availOut > 0L && estimatedBytes > 0L && availOut < requiredBytes) {
                    _uiState.update {
                        it.copy(
                            errorMessage = "Insufficient free storage: estimated output needs ${formatCompactBytes(requiredBytes)}, but only ${formatCompactBytes(availOut)} is free."
                        )
                    }
                    return@launch
                }
                if (shouldOverwrite && availOverwrite > 0L && estimatedBytes > 0L && availOverwrite < requiredBytes) {
                    _uiState.update {
                        it.copy(
                            errorMessage = "Insufficient space on target drive for safe atomic overwrite (needs ${formatCompactBytes(requiredBytes)}, free ${formatCompactBytes(availOverwrite)})."
                        )
                    }
                    return@launch
                }

                val chaptersPath = if (state.chaptersModified && state.chapters.isNotEmpty()) {
                    storage.writeChaptersXml(MkvCommandBuilder.serializeChaptersXml(state.chapters)).absolutePath
                } else null
                val stripChapters = state.chaptersModified && state.chapters.isEmpty()
                val tempFiles = listOfNotNull(chaptersPath)
                tempFiles.forEach { inFlightProtectedPaths.add(it) }

                val args = MkvCommandBuilder.buildMuxArgs(
                    outputPath = outFile.absolutePath,
                    primaryFilePath = state.activeFilePath,
                    segmentTitle = state.segmentTitle,
                    tracks = state.tracks,
                    attachments = state.attachments,
                    chaptersXmlPath = chaptersPath,
                    stripExistingChapters = stripChapters,
                    splitConfig = state.splitConfig,
                    appendedFiles = state.appendedFiles,
                    webmMode = state.muxWebmMode,
                    stripGlobalTags = state.muxStripGlobalTags,
                    stripTrackTags = state.muxStripTrackTags,
                    generateChaptersOnAppend = state.muxGenerateChaptersOnAppend,
                    extraCliArgs = state.customMuxCliArgs
                )
                enqueueJob(
                    title = jobTitle,
                    tool = MkvTool.MKVMERGE,
                    args = args,
                    outputPath = exportTarget,
                    overwriteTarget = overwriteTarget,
                    tempFilesToProtect = tempFiles
                )
            }
            true
        }.onFailure { err ->
            _uiState.update {
                it.copy(errorMessage = "Could not start multiplexing: ${err.message ?: err.javaClass.simpleName}")
            }
        }.getOrDefault(false)
    }

    fun startExtractJob(
        trackIds: Set<Int>,
        attachmentIds: Set<Int>,
        extractChapters: Boolean,
        chaptersSimpleOgm: Boolean,
        extractTags: Boolean,
        extractCuesheet: Boolean,
        extractTimestampsV2: Boolean,
        bypassBatteryGuard: Boolean = false
    ): Boolean {
        return runCatching {
            val state = _uiState.value
            val inputPath = state.activeFilePath ?: return false
            if (!state.isMatroskaContainer) {
                _uiState.update {
                    it.copy(errorMessage = "mkvextract requires a Matroska (.mkv/.mka/.webm) container. Remux this ${state.containerType} file to MKV first.")
                }
                return false
            }
            if (!bypassBatteryGuard && state.lowBatteryGuardEnabled) {
                val lowPct = readLowBatteryPercentIfUnplugged()
                if (lowPct != null) {
                    pendingGuardedAction = {
                        startExtractJob(
                            trackIds, attachmentIds, extractChapters, chaptersSimpleOgm,
                            extractTags, extractCuesheet, extractTimestampsV2, bypassBatteryGuard = true
                        )
                    }
                    _uiState.update {
                        it.copy(
                            lowBatteryWarning = "Battery is at $lowPct% and unplugged. Plug in before extracting or tap Run Anyway."
                        )
                    }
                    return false
                }
            }
            val baseName = state.activeFileName.substringBeforeLast('.')
            val internalTracks = state.tracks.filterNot { it.isExternal }
            val selectedTracks = internalTracks.filter { it.id in trackIds }
            val selectedAttachments = state.attachments.filter { !it.isExternal && it.id in attachmentIds }
            val estimatedExtractBytes = selectedTracks.sumOf { (it.sizeBytes ?: 0L).coerceAtLeast(0L) } +
                selectedAttachments.sumOf { it.sizeBytes.coerceAtLeast(0L) }
            val requiredBytes = if (estimatedExtractBytes > 0L) estimatedExtractBytes + (16L * 1024L * 1024L) else 0L

            viewModelScope.launch {
                val availBytes = withContext(Dispatchers.IO) { storage.getAvailableOutputSpaceBytes() }
                _uiState.update { it.copy(availableStorageBytes = availBytes) }
                if (availBytes > 0L && requiredBytes > 0L && availBytes < requiredBytes) {
                    _uiState.update {
                        it.copy(
                            errorMessage = "Insufficient free storage to extract: needs ~${formatCompactBytes(requiredBytes)}, free ${formatCompactBytes(availBytes)}."
                        )
                    }
                    return@launch
                }
                val jobOutDir = File(storage.outputDir, "extract_${System.currentTimeMillis()}").apply { mkdirs() }
                val args = MkvCommandBuilder.buildExtractArgs(
                    inputPath = inputPath,
                    outputDir = jobOutDir.absolutePath,
                    baseName = baseName,
                    selectedTracks = selectedTracks,
                    allInternalTracks = internalTracks,
                    selectedAttachments = selectedAttachments,
                    extractChapters = extractChapters,
                    chaptersSimpleOgm = chaptersSimpleOgm,
                    extractTags = extractTags,
                    extractCuesheet = extractCuesheet,
                    extractTimestampsV2 = extractTimestampsV2
                )
                enqueueJob("Extract from ${state.activeFileName}", MkvTool.MKVEXTRACT, args, jobOutDir.absolutePath)
            }
            true
        }.onFailure { err ->
            _uiState.update {
                it.copy(errorMessage = "Could not start extraction: ${err.message ?: err.javaClass.simpleName}")
            }
        }.getOrDefault(false)
    }

    fun applyHeaderEditsInPlace(onStarted: () -> Unit = {}) {
        val state = _uiState.value
        val inputPath = state.activeFilePath ?: return
        if (!state.isMatroskaContainer) {
            _uiState.update {
                it.copy(errorMessage = "mkvpropedit only edits Matroska / WebM files. Remux this ${state.containerType} file to MKV first.")
            }
            return
        }
        // Validate non-empty UID & ISO date edits up front instead of silently dropping them
        if (state.segmentUid.trim() != state.originalSegmentUid.trim() &&
            state.segmentUid.isNotBlank() && MkvCommandBuilder.sanitizeHexUid(state.segmentUid) == null
        ) {
            _uiState.update { it.copy(errorMessage = "Invalid Segment UID. Enter 32 hex characters (optional 0x prefix).") }
            return
        }
        if (state.prevSegmentUid.trim() != state.originalPrevSegmentUid.trim() &&
            state.prevSegmentUid.isNotBlank() && MkvCommandBuilder.sanitizeHexUid(state.prevSegmentUid) == null
        ) {
            _uiState.update { it.copy(errorMessage = "Invalid Previous Segment UID. Enter 32 hex characters.") }
            return
        }
        if (state.nextSegmentUid.trim() != state.originalNextSegmentUid.trim() &&
            state.nextSegmentUid.isNotBlank() && MkvCommandBuilder.sanitizeHexUid(state.nextSegmentUid) == null
        ) {
            _uiState.update { it.copy(errorMessage = "Invalid Next Segment UID. Enter 32 hex characters.") }
            return
        }
        if (state.dateUtc.trim() != state.originalDateUtc.trim() &&
            state.dateUtc.isNotBlank() && MkvCommandBuilder.sanitizeIsoDate(state.dateUtc) == null
        ) {
            _uiState.update { it.copy(errorMessage = "Invalid Date format. Use ISO-8601 UTC (YYYY-MM-DDTHH:MM:SSZ).") }
            return
        }

        // Pre-flight diff BEFORE copying multi-GB files or writing temp XMLs
        val globalTagsChanged = state.globalTagFields != state.originalGlobalTagFields
        val shouldWriteChapters = !state.removeChaptersOnPropEdit && state.chaptersModified && state.chapters.isNotEmpty()
        val shouldWriteGlobalTags = !state.removeTagsOnPropEdit &&
            state.globalTagFields.hasAnyContent() &&
            (globalTagsChanged || state.globalTagsCount == 0)
        val clearGlobalTags = !state.removeTagsOnPropEdit &&
            globalTagsChanged &&
            !state.globalTagFields.hasAnyContent()

        val dryRunArgs = MkvCommandBuilder.buildPropEditArgs(
            inputPath = inputPath,
            segmentTitle = state.segmentTitle,
            originalSegmentTitle = state.originalSegmentTitle,
            dateUtc = state.dateUtc,
            originalDateUtc = state.originalDateUtc,
            segmentUid = state.segmentUid,
            originalSegmentUid = state.originalSegmentUid,
            prevSegmentUid = state.prevSegmentUid,
            originalPrevSegmentUid = state.originalPrevSegmentUid,
            nextSegmentUid = state.nextSegmentUid,
            originalNextSegmentUid = state.originalNextSegmentUid,
            tracks = state.tracks,
            originalTrackHeaders = state.originalTrackHeaders,
            chaptersXmlPath = if (shouldWriteChapters) "chapters.xml" else null,
            globalTagsXmlPath = if (shouldWriteGlobalTags) "global_tags.xml" else null,
            clearGlobalTags = clearGlobalTags,
            removeChapters = state.removeChaptersOnPropEdit,
            removeTags = state.removeTagsOnPropEdit,
            deleteAttachmentIds = state.deleteAttachmentIds.toList(),
            attachmentOps = state.propEditAttachmentOps,
            trackStatsAction = state.trackStatsAction,
            extraCliArgs = state.customPropEditCliArgs
        )
        if (dryRunArgs.size <= 1) {
            _uiState.update { it.copy(errorMessage = "No header changes detected to write.") }
            return
        }

        viewModelScope.launch {
            runCatching {
                val shouldOverwrite = state.overwriteOriginal && canOverwriteActiveContainer(state)
                val (targetPath, overwriteTarget) = resolvePropEditTarget(state, inputPath, shouldOverwrite)
                val chaptersPath = if (shouldWriteChapters) {
                    storage.writeChaptersXml(MkvCommandBuilder.serializeChaptersXml(state.chapters)).absolutePath
                } else null
                val globalTagsPath = if (shouldWriteGlobalTags) {
                    storage.writeTagsXml(MkvCommandBuilder.serializeGlobalTagsXml(state.globalTagFields)).absolutePath
                } else null
                val tempFiles = listOfNotNull(chaptersPath, globalTagsPath)
                tempFiles.forEach { inFlightProtectedPaths.add(it) }

                val args = MkvCommandBuilder.buildPropEditArgs(
                    inputPath = targetPath,
                    segmentTitle = state.segmentTitle,
                    originalSegmentTitle = state.originalSegmentTitle,
                    dateUtc = state.dateUtc,
                    originalDateUtc = state.originalDateUtc,
                    segmentUid = state.segmentUid,
                    originalSegmentUid = state.originalSegmentUid,
                    prevSegmentUid = state.prevSegmentUid,
                    originalPrevSegmentUid = state.originalPrevSegmentUid,
                    nextSegmentUid = state.nextSegmentUid,
                    originalNextSegmentUid = state.originalNextSegmentUid,
                    tracks = state.tracks,
                    originalTrackHeaders = state.originalTrackHeaders,
                    chaptersXmlPath = chaptersPath,
                    globalTagsXmlPath = globalTagsPath,
                    clearGlobalTags = clearGlobalTags,
                    removeChapters = state.removeChaptersOnPropEdit,
                    removeTags = state.removeTagsOnPropEdit,
                    deleteAttachmentIds = state.deleteAttachmentIds.toList(),
                    attachmentOps = state.propEditAttachmentOps,
                    trackStatsAction = state.trackStatsAction,
                    extraCliArgs = state.customPropEditCliArgs
                )
                val title = when {
                    overwriteTarget?.isInPlaceAlready == true -> "Instant In-Place Patch: ${state.activeFileName}"
                    shouldOverwrite -> "Patch headers (SAF sync): ${state.activeFileName}"
                    else -> "Edit headers (copy): ${state.activeFileName}"
                }
                onStarted()
                enqueueJob(title, MkvTool.MKVPROPEDIT, args, targetPath, overwriteTarget, tempFiles)
            }.onFailure { err ->
                _uiState.update {
                    it.copy(errorMessage = "Header edit failed to start: ${err.message ?: err.javaClass.simpleName}")
                }
            }
        }
    }

    fun applyChaptersOnly(onStarted: () -> Unit = {}) {
        val state = _uiState.value
        val inputPath = state.activeFilePath ?: return
        if (!state.isMatroskaContainer) {
            _uiState.update {
                it.copy(errorMessage = "Writing chapters in-place requires a Matroska / WebM file. Remux to MKV first.")
            }
            return
        }
        viewModelScope.launch {
            runCatching {
                val shouldOverwrite = state.overwriteOriginal && canOverwriteActiveContainer(state)
                val (targetPath, overwriteTarget) = resolvePropEditTarget(state, inputPath, shouldOverwrite)
                val xmlFile = if (state.chapters.isNotEmpty()) {
                    storage.writeChaptersXml(MkvCommandBuilder.serializeChaptersXml(state.chapters))
                } else null
                val tempFiles = listOfNotNull(xmlFile?.absolutePath)
                tempFiles.forEach { inFlightProtectedPaths.add(it) }
                val args = if (xmlFile == null) {
                    listOf(targetPath, "--chapters", "")
                } else {
                    listOf(targetPath, "--chapters", xmlFile.absolutePath)
                }
                val title = when {
                    state.chapters.isEmpty() && overwriteTarget?.isInPlaceAlready == true ->
                        "Instant Clear Chapters: ${state.activeFileName}"
                    state.chapters.isEmpty() && shouldOverwrite ->
                        "Clear chapters (SAF sync): ${state.activeFileName}"
                    state.chapters.isEmpty() ->
                        "Clear chapters (copy): ${state.activeFileName}"
                    overwriteTarget?.isInPlaceAlready == true ->
                        "Instant Patch ${state.chapters.size} chapters"
                    shouldOverwrite ->
                        "Write ${state.chapters.size} chapters (SAF sync)"
                    else ->
                        "Write ${state.chapters.size} chapters (copy)"
                }
                onStarted()
                enqueueJob(title, MkvTool.MKVPROPEDIT, args, targetPath, overwriteTarget, tempFiles)
            }.onFailure { err ->
                _uiState.update {
                    it.copy(errorMessage = "Chapter write failed to start: ${err.message ?: err.javaClass.simpleName}")
                }
            }
        }
    }

    private suspend fun resolvePropEditTarget(
        state: MkvStudioUiState,
        inputPath: String,
        shouldOverwrite: Boolean
    ): Pair<String, OverwriteTarget?> {
        val file = File(inputPath)
        if (!shouldOverwrite) {
            return storage.makeWritableCopy(inputPath, state.activeFileName).absolutePath to null
        }
        if (state.isDirectFilePath && file.exists() && file.canWrite() && !storage.isInsideStagingDir(inputPath)) {
            return inputPath to OverwriteTarget(
                directPath = inputPath,
                uriString = state.activeFileUri,
                stagedPathToSync = null,
                isInPlaceAlready = true
            )
        }
        if (!state.activeFileUri.isNullOrBlank()) {
            val directResolved = withContext(Dispatchers.IO) {
                runCatching { storage.tryResolveDirectReadableFile(Uri.parse(state.activeFileUri)) }.getOrNull()
            }
            if (directResolved != null && directResolved.exists() && directResolved.canWrite() &&
                !storage.isInsideStagingDir(directResolved.absolutePath)
            ) {
                return directResolved.absolutePath to OverwriteTarget(
                    directPath = directResolved.absolutePath,
                    uriString = state.activeFileUri,
                    stagedPathToSync = null,
                    isInPlaceAlready = true
                )
            }
        }
        val writablePath = if (file.exists() && file.canWrite()) {
            inputPath
        } else {
            storage.makeWritableCopy(inputPath, state.activeFileName).absolutePath
        }
        return writablePath to OverwriteTarget(
            directPath = if (state.isDirectFilePath) inputPath else null,
            uriString = state.activeFileUri,
            stagedPathToSync = if (!state.isDirectFilePath) inputPath else null,
            isInPlaceAlready = false
        )
    }

    fun cancelJob(jobId: String) {
        // Remove if still queued
        val queuedIdx = pendingJobQueue.indexOfFirst { it.jobId == jobId }
        if (queuedIdx >= 0) {
            val removed = pendingJobQueue.removeAt(queuedIdx)
            removed.tempFilesToProtect.forEach { inFlightProtectedPaths.remove(it) }
        }
        runner.cancel(jobId)
        activeJobCoroutines.remove(jobId)?.cancel()
        val job = _uiState.value.jobs.firstOrNull { it.id == jobId }
        _uiState.update { state ->
            state.copy(
                jobs = state.jobs.map { if (it.id == jobId) it.copy(status = JobStatus.CANCELLED) else it }
            )
        }
        if (job != null && job.overwriteOriginal && !job.outputPath.isNullOrBlank()) {
            val outPath = job.outputPath
            if (File(outPath).name.startsWith(".tmp_overwrite_")) {
                viewModelScope.launch(Dispatchers.IO) {
                    storage.deleteSavedOutputIfInternal(outPath, activeProtectedPaths(_uiState.value))
                    refreshAvailableStorage()
                }
            }
        }
        pumpJobQueue()
        stopJobServiceIfIdle()
    }

    private fun postCompletionNotification(jobId: String, title: String, success: Boolean, summary: String) {
        val ctx = getApplication<Application>()
        runCatching {
            val manager = ctx.getSystemService(NotificationManager::class.java) ?: return
            val openIntent = Intent(ctx, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val openPi = PendingIntent.getActivity(
                ctx,
                101,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val notif = NotificationCompat.Builder(ctx, MkvStudioApp.JOBS_CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_notification_jobs)
                .setContentTitle(title)
                .setContentText(summary.ifBlank { if (success) "Completed successfully" else "Job failed" })
                .setContentIntent(openPi)
                .setAutoCancel(true)
                .addAction(0, "Open App", openPi)
                .build()
            manager.notify(jobId.hashCode(), notif)
        }
    }

    private fun stopJobServiceIfIdle() {
        val stillBusy = _uiState.value.jobs.any {
            it.status == JobStatus.RUNNING ||
                it.status == JobStatus.QUEUED ||
                it.saveStatus == JobSaveStatus.SAVING
        }
        if (!stillBusy && pendingJobQueue.isEmpty()) {
            val ctx = getApplication<Application>()
            runCatching {
                ctx.stopService(Intent(ctx, MkvJobService::class.java))
            }
        }
    }

    private fun enqueueJob(
        title: String,
        tool: MkvTool,
        args: List<String>,
        outputPath: String?,
        overwriteTarget: OverwriteTarget? = null,
        tempFilesToProtect: List<String> = emptyList()
    ) {
        val jobId = UUID.randomUUID().toString()
        val hasRunning = _uiState.value.jobs.any { it.status == JobStatus.RUNNING }
        val cmdPreview = "${tool.displayName} " + args.joinToString(" ") { MkvCommandBuilder.shellQuoteArg(it) }
        val newJob = MkvJobRecord(
            id = jobId,
            title = title,
            tool = tool,
            commandPreview = cmdPreview,
            status = if (hasRunning) JobStatus.QUEUED else JobStatus.RUNNING,
            progress = 0,
            logs = emptyList(),
            outputPath = outputPath,
            overwriteOriginal = overwriteTarget != null,
            startedAtMs = SystemClock.elapsedRealtime(),
            inputSizeBytes = _uiState.value.fileSizeBytes
        )
        _uiState.update { it.copy(jobs = listOf(newJob) + it.jobs, errorMessage = null) }

        val spec = PendingJobSpec(jobId, title, tool, args, outputPath, overwriteTarget, tempFilesToProtect)
        if (hasRunning) {
            pendingJobQueue.addLast(spec)
        } else {
            launchJobSpec(spec)
        }
    }

    private fun pumpJobQueue() {
        if (_uiState.value.jobs.any { it.status == JobStatus.RUNNING }) return
        val next = pendingJobQueue.removeFirstOrNull() ?: return
        updateJob(next.jobId) { it.copy(status = JobStatus.RUNNING, startedAtMs = SystemClock.elapsedRealtime()) }
        launchJobSpec(next)
    }

    private fun launchJobSpec(spec: PendingJobSpec) {
        val jobId = spec.jobId
        val title = spec.title
        val tool = spec.tool
        val args = spec.args
        val outputPath = spec.outputPath
        val overwriteTarget = spec.overwriteTarget
        val jobStartMs = SystemClock.elapsedRealtime()
        val ctx = getApplication<Application>()

        runCatching {
            ContextCompat.startForegroundService(
                ctx,
                Intent(ctx, MkvJobService::class.java).apply {
                    action = MkvJobService.ACTION_START
                    putExtra(MkvJobService.EXTRA_TITLE, title)
                    putExtra(MkvJobService.EXTRA_JOB_ID, jobId)
                }
            )
        }

        val jobCoroutine = viewModelScope.launch {
            val logBuffer = ArrayDeque<String>(80)
            var lastProgressUiMs = 0L
            var lastNotifUpdateMs = 0L
            try {
                runner.execute(jobId, tool, args).collect { event ->
                    when (event) {
                        is ExecutionEvent.Progress -> {
                            val nowMs = SystemClock.elapsedRealtime()
                            if (nowMs - lastProgressUiMs >= 65L || event.percent == 0 || event.percent >= 100) {
                                lastProgressUiMs = nowMs
                                updateJob(jobId) { it.copy(progress = event.percent) }
                            }
                            if (MkvJobService.isRunning && (nowMs - lastNotifUpdateMs >= 400L || event.percent >= 100)) {
                                lastNotifUpdateMs = nowMs
                                runCatching {
                                    ctx.startService(
                                        Intent(ctx, MkvJobService::class.java).apply {
                                            action = MkvJobService.ACTION_UPDATE
                                            putExtra(MkvJobService.EXTRA_TITLE, title)
                                            putExtra(MkvJobService.EXTRA_PROGRESS, event.percent)
                                            putExtra(MkvJobService.EXTRA_JOB_ID, jobId)
                                        }
                                    )
                                }
                            }
                        }
                        is ExecutionEvent.LogLine -> {
                            if (logBuffer.size >= 80) logBuffer.removeFirst()
                            logBuffer.addLast(event.line)
                        }
                        is ExecutionEvent.Completed -> {
                            val elapsedMs = (SystemClock.elapsedRealtime() - jobStartMs).coerceAtLeast(100L)
                            val nextStatus = if (event.exitCode == 0) JobStatus.COMPLETED else JobStatus.FAILED
                            val finalLogs = if (event.exitCode == 0) {
                                logBuffer.toList()
                            } else {
                                logBuffer.toList() + "Exited with code ${event.exitCode}"
                            }
                            val lastDetail = logBuffer.lastOrNull { it.isNotBlank() }?.take(140)
                            val measuredOutBytes = if (event.exitCode == 0 && !outputPath.isNullOrBlank()) {
                                withContext(Dispatchers.IO) {
                                    val f = File(outputPath)
                                    if (f.isDirectory) f.listFiles()?.sumOf { it.length() } ?: 0L else f.length()
                                }
                            } else 0L

                            if (event.exitCode == 0 && overwriteTarget != null && !outputPath.isNullOrBlank()) {
                                if (overwriteTarget.isInPlaceAlready) {
                                    updateJob(jobId) {
                                        it.copy(
                                            status = JobStatus.COMPLETED,
                                            progress = 100,
                                            logs = finalLogs,
                                            saveStatus = JobSaveStatus.SAVED,
                                            saveProgress = 100,
                                            saveEtaSeconds = null,
                                            savedCount = 1,
                                            durationMs = elapsedMs,
                                            outputSizeBytes = measuredOutBytes
                                        )
                                    }
                                    _uiState.update { s ->
                                        if (s.activeFilePath == outputPath && measuredOutBytes > 0L) {
                                            s.copy(
                                                fileSizeBytes = measuredOutBytes,
                                                originalSegmentTitle = s.segmentTitle,
                                                originalDateUtc = s.dateUtc,
                                                originalSegmentUid = s.segmentUid,
                                                originalPrevSegmentUid = s.prevSegmentUid,
                                                originalNextSegmentUid = s.nextSegmentUid,
                                                originalTrackHeaders = s.tracks.associate { tr -> tr.id to snapshotTrack(tr) },
                                                propEditAttachmentOps = emptyList(),
                                                deleteAttachmentIds = emptySet(),
                                                trackStatsAction = TrackStatsAction.NONE,
                                                globalTagFields = if (s.removeTagsOnPropEdit) GlobalTagFields() else s.globalTagFields,
                                                originalGlobalTagFields = if (s.removeTagsOnPropEdit) GlobalTagFields() else s.globalTagFields,
                                                chaptersModified = false,
                                                removeChaptersOnPropEdit = false,
                                                removeTagsOnPropEdit = false
                                            )
                                        } else s
                                    }
                                    if (_uiState.value.activeFilePath == outputPath) {
                                        reloadActiveContainerSilently(outputPath)
                                    }
                                    postCompletionNotification(jobId, title, true, "Patched in-place (${elapsedMs}ms)")
                                } else {
                                    updateJob(jobId) {
                                        it.copy(
                                            status = JobStatus.COMPLETED,
                                            progress = 100,
                                            logs = finalLogs,
                                            saveStatus = JobSaveStatus.SAVING,
                                            saveProgress = 0,
                                            saveEtaSeconds = null,
                                            saveStageLabel = "Preparing target file...",
                                            saveIndeterminate = true,
                                            durationMs = elapsedMs,
                                            outputSizeBytes = measuredOutBytes
                                        )
                                    }
                                    val overwriteResult = storage.overwriteOriginalFile(
                                        sourceFile = File(outputPath),
                                        originalDirectPath = overwriteTarget.directPath,
                                        originalUriString = overwriteTarget.uriString,
                                        onProgress = { pct, etaSec, stageLabel, indeterminate ->
                                            updateJob(jobId) {
                                                it.copy(
                                                    saveStatus = JobSaveStatus.SAVING,
                                                    saveProgress = pct,
                                                    saveEtaSeconds = etaSec,
                                                    saveStageLabel = stageLabel,
                                                    saveIndeterminate = indeterminate
                                                )
                                            }
                                        }
                                    )
                                    overwriteResult.onSuccess { writtenBytes ->
                                        val srcFile = File(outputPath)
                                        if (!overwriteTarget.stagedPathToSync.isNullOrBlank() &&
                                            outputPath != overwriteTarget.stagedPathToSync
                                        ) {
                                            updateJob(jobId) {
                                                it.copy(
                                                    saveStatus = JobSaveStatus.SAVING,
                                                    saveProgress = 97,
                                                    saveEtaSeconds = null,
                                                    saveStageLabel = "Syncing session cache...",
                                                    saveIndeterminate = false
                                                )
                                            }
                                            storage.replaceStagedFileAndDeleteSource(
                                                srcFile,
                                                overwriteTarget.stagedPathToSync,
                                                onProgress = { cachePct ->
                                                    val mapped = 96 + (cachePct * 3) / 100
                                                    updateJob(jobId) {
                                                        it.copy(
                                                            saveStatus = JobSaveStatus.SAVING,
                                                            saveProgress = mapped.coerceIn(96, 99),
                                                            saveEtaSeconds = null,
                                                            saveStageLabel = "Syncing session cache ($cachePct%)",
                                                            saveIndeterminate = false
                                                        )
                                                    }
                                                }
                                            )
                                        } else if (outputPath != overwriteTarget.directPath &&
                                            outputPath != overwriteTarget.stagedPathToSync
                                        ) {
                                            updateJob(jobId) {
                                                it.copy(
                                                    saveStatus = JobSaveStatus.SAVING,
                                                    saveProgress = 98,
                                                    saveEtaSeconds = null,
                                                    saveStageLabel = "Cleaning temp output...",
                                                    saveIndeterminate = true
                                                )
                                            }
                                            val protectedNow = activeProtectedPaths(_uiState.value)
                                            withContext(Dispatchers.IO) {
                                                storage.deleteSavedOutputIfInternal(outputPath, protectedNow)
                                            }
                                        }
                                        val totalElapsedMs = (SystemClock.elapsedRealtime() - jobStartMs).coerceAtLeast(100L)
                                        updateJob(jobId) {
                                            it.copy(
                                                saveStatus = JobSaveStatus.SAVED,
                                                saveProgress = 100,
                                                saveEtaSeconds = null,
                                                saveStageLabel = "Overwritten",
                                                saveIndeterminate = false,
                                                savedCount = 1,
                                                durationMs = totalElapsedMs,
                                                outputSizeBytes = if (writtenBytes > 0L) writtenBytes else it.outputSizeBytes
                                            )
                                        }
                                        _uiState.update { s ->
                                            val isSameContainer = (overwriteTarget.uriString != null && s.activeFileUri == overwriteTarget.uriString) ||
                                                (overwriteTarget.directPath != null && s.activeFilePath == overwriteTarget.directPath)
                                            if (isSameContainer && writtenBytes > 0L) {
                                                s.copy(
                                                    fileSizeBytes = writtenBytes,
                                                    originalSegmentTitle = s.segmentTitle,
                                                    originalDateUtc = s.dateUtc,
                                                    originalSegmentUid = s.segmentUid,
                                                    originalPrevSegmentUid = s.prevSegmentUid,
                                                    originalNextSegmentUid = s.nextSegmentUid,
                                                    originalTrackHeaders = s.tracks.associate { tr -> tr.id to snapshotTrack(tr) },
                                                    propEditAttachmentOps = emptyList(),
                                                    deleteAttachmentIds = emptySet(),
                                                    trackStatsAction = TrackStatsAction.NONE,
                                                    globalTagFields = if (s.removeTagsOnPropEdit) GlobalTagFields() else s.globalTagFields,
                                                    originalGlobalTagFields = if (s.removeTagsOnPropEdit) GlobalTagFields() else s.globalTagFields,
                                                    chaptersModified = false,
                                                    removeChaptersOnPropEdit = false,
                                                    removeTagsOnPropEdit = false
                                                )
                                            } else s
                                        }
                                        val activePathNow = _uiState.value.activeFilePath
                                        if (!activePathNow.isNullOrBlank()) {
                                            reloadActiveContainerSilently(activePathNow)
                                        }
                                        postCompletionNotification(jobId, title, true, "Saved (${formatCompactBytes(writtenBytes)})")
                                    }.onFailure { err ->
                                        if (err is CancellationException) throw err
                                        updateJob(jobId) {
                                            it.copy(
                                                saveStatus = JobSaveStatus.FAILED,
                                                saveProgress = 0,
                                                saveEtaSeconds = null,
                                                saveStageLabel = "",
                                                saveIndeterminate = false,
                                                logs = it.logs + "Overwrite blocked: ${err.message ?: "Write permission denied"}"
                                            )
                                        }
                                        _uiState.update {
                                            it.copy(
                                                errorMessage = err.message
                                                    ?: "Android blocked direct overwrite. Use Save to Folder on the job card instead."
                                            )
                                        }
                                        postCompletionNotification(jobId, title, false, "Overwrite blocked — tap to save copy")
                                    }
                                }
                            } else {
                                updateJob(jobId) {
                                    it.copy(
                                        status = nextStatus,
                                        progress = if (event.exitCode == 0) 100 else it.progress,
                                        logs = finalLogs,
                                        durationMs = elapsedMs,
                                        outputSizeBytes = measuredOutBytes
                                    )
                                }
                                if (event.exitCode != 0) {
                                    val detailSuffix = if (!lastDetail.isNullOrBlank()) ": $lastDetail" else ""
                                    _uiState.update {
                                        it.copy(errorMessage = "${tool.displayName} failed (exit ${event.exitCode})$detailSuffix")
                                    }
                                }
                                if (event.exitCode != 0 && overwriteTarget != null && !outputPath.isNullOrBlank() &&
                                    File(outputPath).name.startsWith(".tmp_overwrite_")
                                ) {
                                    withContext(Dispatchers.IO) {
                                        storage.deleteSavedOutputIfInternal(outputPath, activeProtectedPaths(_uiState.value))
                                    }
                                }
                                postCompletionNotification(
                                    jobId,
                                    title,
                                    event.exitCode == 0,
                                    if (event.exitCode == 0) "Completed (${formatCompactBytes(measuredOutBytes)})"
                                    else "Failed (exit ${event.exitCode})"
                                )
                            }
                        }
                        is ExecutionEvent.Failed -> {
                            val elapsedMs = (SystemClock.elapsedRealtime() - jobStartMs).coerceAtLeast(100L)
                            val finalLogs = logBuffer.toList() + "Error: ${event.error}"
                            updateJob(jobId) {
                                it.copy(status = JobStatus.FAILED, logs = finalLogs, durationMs = elapsedMs)
                            }
                            _uiState.update {
                                it.copy(errorMessage = "Job failed: ${event.error}")
                            }
                            if (overwriteTarget != null && !outputPath.isNullOrBlank() &&
                                File(outputPath).name.startsWith(".tmp_overwrite_")
                            ) {
                                withContext(Dispatchers.IO) {
                                    storage.deleteSavedOutputIfInternal(outputPath, activeProtectedPaths(_uiState.value))
                                }
                            }
                            postCompletionNotification(jobId, title, false, event.error)
                        }
                    }
                }
            } catch (_: CancellationException) {
                if (overwriteTarget != null && !outputPath.isNullOrBlank() &&
                    File(outputPath).name.startsWith(".tmp_overwrite_")
                ) {
                    storage.deleteSavedOutputIfInternal(outputPath, activeProtectedPaths(_uiState.value))
                }
            } finally {
                spec.tempFilesToProtect.forEach { inFlightProtectedPaths.remove(it) }
                activeJobCoroutines.remove(jobId)
                refreshAvailableStorage()
                pumpJobQueue()
                stopJobServiceIfIdle()
            }
        }
        activeJobCoroutines[jobId] = jobCoroutine
    }

    private fun updateJob(jobId: String, transform: (MkvJobRecord) -> MkvJobRecord) {
        _uiState.update { state ->
            state.copy(jobs = state.jobs.map { if (it.id == jobId) transform(it) else it })
        }
    }
}
