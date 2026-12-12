package com.mkvstudio.android.ui.screens

import androidx.compose.animation.AnimatedVisibility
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mkvstudio.android.data.model.JobSaveStatus
import com.mkvstudio.android.data.model.JobStatus
import com.mkvstudio.android.data.model.MkvJobRecord
import com.mkvstudio.android.data.model.MkvTool
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.theme.ExpressiveMotion
import com.mkvstudio.android.ui.theme.LocalStreamPalette
import com.mkvstudio.android.viewmodel.MkvStudioUiState

@Composable
fun JobQueueScreen(
    state: MkvStudioUiState,
    listState: LazyListState,
    bottomNavInset: Dp = 0.dp,
    onCancel: (String) -> Unit,
    onClearFinished: () -> Unit,
    onSaveToFolder: (jobId: String, outputPath: String) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val haptic = LocalHapticFeedback.current
    val finishedCount = state.jobs.count {
        it.status == JobStatus.COMPLETED || it.status == JobStatus.FAILED || it.status == JobStatus.CANCELLED
    }

    if (state.jobs.isEmpty()) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(start = 24.dp, end = 24.dp, top = 24.dp, bottom = bottomNavInset + 24.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CardShape24)
                    .background(cs.surfaceContainer)
                    .border(1.dp, cardHairlineColor(), CardShape24)
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(cs.surfaceContainerHigh),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(StudioIcons.Clock, null, tint = cs.onSurfaceVariant, modifier = Modifier.size(22.dp))
                }
                Text("No Jobs Yet", style = MaterialTheme.typography.titleLarge, color = cs.onSurface)
                Text(
                    text = "Muxing, extraction, and header patch jobs will stream live progress and logs here.",
                    style = MaterialTheme.typography.bodySmall,
                    color = cs.onSurfaceVariant,
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center
                )
            }
        }
        return
    }

    LazyColumn(
        state = listState,
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 8.dp, bottom = bottomNavInset + 20.dp),
        verticalArrangement = Arrangement.spacedBy(0.dp)
    ) {
        item(key = "jobs_header") {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Job Queue (${state.jobs.size})",
                    style = MaterialTheme.typography.titleLarge,
                    color = cs.onSurface
                )
                if (finishedCount > 0) {
                    Row(
                        modifier = Modifier
                            .clip(PillShape12)
                            .background(cs.surfaceContainerHigh)
                            .border(1.dp, cardHairlineColor(), PillShape12)
                            .clickable {
                                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                onClearFinished()
                            }
                            .padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                    ) {
                        Icon(Icons.Rounded.Delete, null, tint = cs.onSurfaceVariant, modifier = Modifier.size(13.dp))
                        Text(
                            text = "Clear Finished ($finishedCount)",
                            style = MaterialTheme.typography.labelMedium,
                            color = cs.onSurfaceVariant
                        )
                    }
                }
            }
        }

        itemsIndexed(items = state.jobs, key = { _, it -> it.id }) { idx, job ->
            val shape = segmentedItemShape(idx, state.jobs.size, outer = 22.dp, inner = 5.dp)
            JobCard(
                job = job,
                shape = shape,
                modifier = Modifier.padding(top = if (idx == 0) 0.dp else 2.5.dp),
                onCancel = { onCancel(job.id) },
                onSaveToFolder = { path -> onSaveToFolder(job.id, path) }
            )
        }
    }
}

@Composable
private fun JobCard(
    job: MkvJobRecord,
    shape: RoundedCornerShape,
    modifier: Modifier = Modifier,
    onCancel: () -> Unit,
    onSaveToFolder: (String) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current
    val clipboard = LocalClipboardManager.current
    val haptic = LocalHapticFeedback.current
    var logsExpanded by remember(job.id) { mutableStateOf(job.status == JobStatus.FAILED) }

    val isRunning = job.status == JobStatus.RUNNING
    val isSaving = job.saveStatus == JobSaveStatus.SAVING
    val isActive = isRunning || isSaving

    val (statusLabel, statusBg, statusFg) = when (job.status) {
        JobStatus.RUNNING -> Triple("Running", cs.primaryContainer, cs.onPrimaryContainer)
        JobStatus.QUEUED -> Triple("Queued", cs.surfaceContainerHigh, cs.onSurfaceVariant)
        JobStatus.COMPLETED -> when (job.saveStatus) {
            JobSaveStatus.SAVING -> Triple(
                if (job.overwriteOriginal) "Overwriting..." else "Saving...",
                cs.secondaryContainer,
                cs.onSecondaryContainer
            )
            JobSaveStatus.SAVED -> Triple(
                if (job.overwriteOriginal) "Overwritten" else "Saved",
                sp.successBg,
                sp.successFg
            )
            else -> Triple("Completed", sp.successBg, sp.successFg)
        }
        JobStatus.FAILED -> Triple("Failed", cs.errorContainer, cs.onErrorContainer)
        JobStatus.CANCELLED -> Triple("Cancelled", cs.surfaceContainerHigh, cs.onSurfaceVariant)
    }

    val liveStageText = when {
        isRunning && job.tool == MkvTool.MKVMERGE -> "Muxing streams... ${job.progress}%"
        isRunning && job.tool == MkvTool.MKVEXTRACT -> "Extracting assets... ${job.progress}%"
        isRunning && job.tool == MkvTool.MKVPROPEDIT -> "Patching Matroska headers..."
        isSaving && job.overwriteOriginal -> {
            val eta = job.saveEtaSeconds?.let { " · ETA ${it}s" } ?: ""
            "Overwriting original... ${job.saveProgress}%$eta"
        }
        isSaving -> {
            val eta = job.saveEtaSeconds?.let { " · ETA ${it}s" } ?: ""
            "Saving to device folder... ${job.saveProgress}%$eta"
        }
        else -> null
    }

    val deltaText = remember(job.inputSizeBytes, job.outputSizeBytes, job.tool, job.status) {
        if (job.status == JobStatus.COMPLETED &&
            job.tool == MkvTool.MKVMERGE &&
            job.inputSizeBytes > 0L &&
            job.outputSizeBytes > 0L
        ) {
            val diff = job.outputSizeBytes - job.inputSizeBytes
            when {
                diff < -1024L * 1024L -> "-${formatBytes(-diff)} saved"
                diff > 1024L * 1024L -> "+${formatBytes(diff)}"
                else -> null
            }
        } else null
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(cs.surfaceContainer)
            .border(
                1.dp,
                if (isActive) cs.primary.copy(alpha = 0.45f) else cardHairlineColor(),
                shape
            )
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Top Row: Shape-Morphing Loader (if active) + Title + Status Chip
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(9.dp)
        ) {
            if (isActive) {
                ExpressiveMorphingLoader(
                    size = 26.dp,
                    containerColor = cs.primaryContainer,
                    contentColor = cs.primary
                )
            } else if (job.status == JobStatus.COMPLETED) {
                ExpressiveSoftBurstBadge(
                    containerColor = sp.successBg,
                    contentColor = sp.successFg,
                    size = 26.dp
                ) { tint ->
                    Icon(
                        imageVector = Icons.Rounded.Check,
                        contentDescription = "Completed",
                        tint = tint,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = job.title,
                    style = MaterialTheme.typography.titleMedium,
                    color = cs.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                if (liveStageText != null) {
                    Text(
                        text = liveStageText,
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.primary
                    )
                } else {
                    val metrics = buildList {
                        add(job.tool.displayName)
                        job.durationMs?.let { add(formatElapsedMs(it)) }
                        if (job.outputSizeBytes > 0L) add(formatBytes(job.outputSizeBytes))
                    }.joinToString(" · ")
                    Text(
                        text = metrics,
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.onSurfaceVariant
                    )
                }
            }
            MicroChip(
                label = statusLabel,
                tintBg = statusBg,
                tintFg = statusFg,
                emphasized = true
            )
        }

        // Material 3 Expressive Wavy Progress Bar ONLY while running or saving (hidden once finished!)
        if (isActive) {
            val targetProg = if (isSaving) job.saveProgress else job.progress
            ExpressiveWavyProgressIndicator(
                progress = targetProg.coerceIn(0, 100) / 100f,
                color = cs.primary,
                trackColor = cs.surfaceContainerHigh
            )
        }

        // Size delta & action row
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            if (deltaText != null) {
                MicroChip(
                    label = deltaText,
                    tintBg = if (deltaText.startsWith("-")) sp.successBg else cs.surfaceContainerHigh,
                    tintFg = if (deltaText.startsWith("-")) sp.successFg else cs.onSurfaceVariant,
                    monospace = true
                )
            }

            Row(
                modifier = Modifier
                    .clip(PillShape12)
                    .background(cs.surfaceContainerLow)
                    .border(1.dp, cardHairlineColor(), PillShape12)
                    .clickable {
                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        logsExpanded = !logsExpanded
                    }
                    .padding(horizontal = 9.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                Icon(StudioIcons.Terminal, null, tint = cs.onSurfaceVariant, modifier = Modifier.size(13.dp))
                Text(
                    text = if (logsExpanded) "Hide Logs" else "Command & Logs",
                    style = MaterialTheme.typography.labelSmall,
                    color = cs.onSurfaceVariant
                )
            }

            Spacer(modifier = Modifier.weight(1f))

            if (isRunning) {
                Row(
                    modifier = Modifier
                        .clip(PillShape12)
                        .background(cs.errorContainer)
                        .clickable {
                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                            onCancel()
                        }
                        .padding(horizontal = 11.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(Icons.Rounded.Close, null, tint = cs.onErrorContainer, modifier = Modifier.size(14.dp))
                    Text("Cancel", style = MaterialTheme.typography.labelMedium, color = cs.onErrorContainer)
                }
            } else if (job.status == JobStatus.COMPLETED &&
                !job.outputPath.isNullOrBlank() &&
                job.saveStatus != JobSaveStatus.SAVED &&
                job.saveStatus != JobSaveStatus.SAVING
            ) {
                Row(
                    modifier = Modifier
                        .clip(PillShape12)
                        .background(cs.primary)
                        .clickable {
                            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                            onSaveToFolder(job.outputPath)
                        }
                        .padding(horizontal = 12.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Icon(StudioIcons.FolderOpen, null, tint = cs.onPrimary, modifier = Modifier.size(13.dp))
                    Text("Save to Folder", style = MaterialTheme.typography.labelMedium, color = cs.onPrimary)
                }
            } else if (job.saveStatus == JobSaveStatus.SAVED) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(Icons.Rounded.Check, null, tint = sp.successFg, modifier = Modifier.size(14.dp))
                    Text(
                        text = if (job.overwriteOriginal) "In-place" else "${job.savedCount} saved",
                        style = MaterialTheme.typography.labelSmall,
                        color = sp.successFg
                    )
                }
            }
        }

        // Collapsible Command & Logs Viewer with Spring Motion
        AnimatedVisibility(
            visible = logsExpanded,
            enter = expandVertically(ExpressiveMotion.defaultSpatial()) + fadeIn(ExpressiveMotion.defaultEffects()),
            exit = shrinkVertically(ExpressiveMotion.defaultSpatial()) + fadeOut(ExpressiveMotion.fastEffects())
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(cs.surfaceContainerLow)
                    .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
                    .padding(10.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "CLI Command",
                        style = MaterialTheme.typography.labelSmall,
                        color = cs.primary
                    )
                    Text(
                        text = "Copy",
                        style = MaterialTheme.typography.labelSmall,
                        color = cs.primary,
                        modifier = Modifier.clickable {
                            clipboard.setText(AnnotatedString(job.commandPreview))
                        }
                    )
                }
                Text(
                    text = job.commandPreview,
                    fontFamily = FontFamily.Monospace,
                    fontSize = 10.sp,
                    lineHeight = 14.sp,
                    color = cs.onSurface,
                    modifier = Modifier.horizontalScroll(rememberScrollState())
                )
                if (job.logs.isNotEmpty()) {
                    HorizontalDivider(color = cardHairlineColor(), thickness = 1.dp)
                    Text(
                        text = job.logs.takeLast(14).joinToString("\n"),
                        fontFamily = FontFamily.Monospace,
                        fontSize = 10.sp,
                        lineHeight = 14.sp,
                        color = cs.onSurfaceVariant
                    )
                }
            }
        }
    }
}
