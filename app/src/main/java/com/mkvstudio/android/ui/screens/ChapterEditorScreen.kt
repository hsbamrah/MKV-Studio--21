package com.mkvstudio.android.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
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
import com.mkvstudio.android.core.engine.MkvCommandBuilder
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.theme.ExpressiveMotion
import com.mkvstudio.android.ui.theme.LocalStreamPalette
import com.mkvstudio.android.ui.theme.StudioMonoFont
import com.mkvstudio.android.viewmodel.MkvStudioUiState
import java.util.Locale

private fun parseTimestampSeconds(ts: String): Long {
    val clean = ts.trim().substringBefore('.')
    val parts = clean.split(':')
    return when (parts.size) {
        3 -> {
            val h = parts[0].toLongOrNull() ?: 0L
            val m = parts[1].toLongOrNull() ?: 0L
            val s = parts[2].toLongOrNull() ?: 0L
            h * 3600L + m * 60L + s
        }
        2 -> {
            val m = parts[0].toLongOrNull() ?: 0L
            val s = parts[1].toLongOrNull() ?: 0L
            m * 60L + s
        }
        else -> parts.firstOrNull()?.toLongOrNull() ?: 0L
    }.coerceAtLeast(0L)
}

private fun formatChapterTimestamp(totalSec: Long): String {
    val sec = totalSec.coerceAtLeast(0L)
    val h = sec / 3600L
    val m = (sec % 3600L) / 60L
    val s = sec % 60L
    return String.format(Locale.US, "%02d:%02d:%02d.000", h, m, s)
}

@Composable
fun ChapterEditorScreen(
    state: MkvStudioUiState,
    listState: LazyListState,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit,
    onEnableDirectStorage: () -> Unit,
    onAddChapter: (title: String, start: String, end: String, lang: String) -> Boolean,
    onImportChapters: () -> Unit,
    onImportTimestampsText: (String) -> Unit,
    onRemoveChapter: (Long) -> Unit,
    onToggleOverwriteOriginal: (Boolean) -> Unit,
    onWriteChapters: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current
    val clipboard = LocalClipboardManager.current

    if (state.activeFilePath == null) {
        EmptyToolPlaceholder(
            icon = StudioIcons.Bookmark,
            title = "Chapter Timeline & Editor",
            subtitle = "Create, import (XML / OGM), visualize, and write Matroska chapters directly into your container.",
            onOpenFile = onOpenFile
        )
        return
    }

    val suggestedStart = remember(state.chapters) {
        val last = state.chapters.lastOrNull()
        if (last != null) last.endTime.ifBlank { "00:00:00.000" } else "00:00:00.000"
    }
    val suggestedEnd = remember(suggestedStart, state.durationSeconds) {
        val startSec = parseTimestampSeconds(suggestedStart)
        val rawEnd = startSec + 300L
        val endSec = if (state.durationSeconds > 0L && startSec < state.durationSeconds) {
            rawEnd.coerceAtMost(state.durationSeconds)
        } else {
            rawEnd
        }
        formatChapterTimestamp(endSec)
    }

    var newTitle by remember(state.chapters.size) { mutableStateOf("Chapter ${state.chapters.size + 1}") }
    var newStart by remember(suggestedStart) { mutableStateOf(suggestedStart) }
    var newEnd by remember(suggestedEnd) { mutableStateOf(suggestedEnd) }
    var newLang by remember { mutableStateOf("eng") }
    var selectedChapterUid by remember(state.activeFilePath) { mutableStateOf<Long?>(null) }
    var pasteDrawerOpen by remember { mutableStateOf(false) }
    var pasteTimestampsDraft by remember { mutableStateOf("") }
    var copiedFormat by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(copiedFormat) {
        if (copiedFormat != null) {
            kotlinx.coroutines.delay(1500)
            copiedFormat = null
        }
    }

    val canOverwrite = state.isMatroskaContainer &&
        (state.isDirectFilePath || !state.activeFileUri.isNullOrBlank())
    val effectiveOverwrite = state.overwriteOriginal && canOverwrite

    val timelineTotalSec = remember(state.durationSeconds, state.chapters) {
        val maxChapterEnd = state.chapters.maxOfOrNull {
            maxOf(parseTimestampSeconds(it.startTime), parseTimestampSeconds(it.endTime))
        } ?: 0L
        maxOf(state.durationSeconds, maxChapterEnd, 1L)
    }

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
                item(key = "ch_non_mkv") {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 10.dp)
                            .clip(CardShape18)
                            .background(cs.errorContainer)
                            .padding(12.dp)
                    ) {
                        Text(
                            text = "mkvpropedit only edits Matroska / WebM chapters. Remux this ${state.containerType} file to MKV first.",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onErrorContainer
                        )
                    }
                }
            }

            // Zero-Copy Direct In-Place indicator
            if (state.isMatroskaContainer) {
                item(key = "ch_zero_copy") {
                    val isZeroCopy = state.isDirectFilePath
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 10.dp)
                            .clip(CardShape18)
                            .background(if (isZeroCopy) sp.successBg else cs.surfaceContainerHigh)
                            .border(1.dp, if (isZeroCopy) sp.successFg.copy(alpha = 0.35f) else cardHairlineColor(), CardShape18)
                            .padding(horizontal = 12.dp, vertical = 9.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(
                            imageVector = if (isZeroCopy) StudioIcons.Zap else StudioIcons.Info,
                            contentDescription = null,
                            tint = if (isZeroCopy) sp.successFg else cs.primary,
                            modifier = Modifier.size(15.dp)
                        )
                        Text(
                            text = if (isZeroCopy) {
                                "Zero-Copy In-Place Active · Chapter updates patch directly on disk."
                            } else {
                                "Enable Direct Storage to write chapters in-place without copying the MKV."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = if (isZeroCopy) sp.successFg else cs.onSurfaceVariant,
                            modifier = Modifier.weight(1f)
                        )
                        if (!isZeroCopy) {
                            Text(
                                text = "Enable",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = cs.onPrimary,
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .background(cs.primary)
                                    .clickable(onClick = onEnableDirectStorage)
                                    .padding(horizontal = 10.dp, vertical = 5.dp)
                            )
                        }
                    }
                }
            }

            if (state.chapters.isNotEmpty()) {
                item(key = "ch_timeline") {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 10.dp)
                            .heroAccentCard(shape = CardShape20)
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Chapter Timeline",
                                style = MaterialTheme.typography.titleMedium,
                                color = cs.onSurface
                            )
                            Text(
                                text = "${state.chapters.size} markers · ${formatDuration(timelineTotalSec)}",
                                style = MaterialTheme.typography.bodySmall,
                                fontFamily = StudioMonoFont,
                                color = cs.onSurfaceVariant
                            )
                        }

                        val fireHaptic = rememberExpressiveHaptic()
                        val palette = listOf(sp.videoFg, sp.audioFg, sp.subtitleFg, cs.primary, cs.tertiary)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(20.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(cs.surfaceContainerLow),
                            horizontalArrangement = Arrangement.spacedBy(2.dp)
                        ) {
                            state.chapters.forEachIndexed { idx, ch ->
                                val s = parseTimestampSeconds(ch.startTime)
                                val nextStart = state.chapters.getOrNull(idx + 1)?.let { parseTimestampSeconds(it.startTime) }
                                val e = parseTimestampSeconds(ch.endTime).let { parsed ->
                                    if (parsed > s) parsed else nextStart ?: timelineTotalSec
                                }
                                val span = (e - s).coerceAtLeast(1L).toFloat()
                                val selectedSeg = selectedChapterUid == ch.uid
                                Box(
                                    modifier = Modifier
                                        .weight(span)
                                        .fillMaxHeight()
                                        .clip(RoundedCornerShape(5.dp))
                                        .background(
                                            palette[idx % palette.size].copy(
                                                alpha = when {
                                                    selectedChapterUid == null -> 0.85f
                                                    selectedSeg -> 1f
                                                    else -> 0.32f
                                                }
                                            )
                                        )
                                        .clickable {
                                            fireHaptic()
                                            selectedChapterUid = if (selectedSeg) null else ch.uid
                                        }
                                )
                            }
                        }

                        val activeChapter = state.chapters.firstOrNull { it.uid == selectedChapterUid }
                        AnimatedVisibility(
                            visible = activeChapter != null,
                            enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(ExpressiveMotion.defaultEffects()),
                            exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(ExpressiveMotion.fastEffects())
                        ) {
                            activeChapter?.let { ch ->
                                val s = parseTimestampSeconds(ch.startTime)
                                val e = parseTimestampSeconds(ch.endTime).coerceAtLeast(s)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(cs.primaryContainer.copy(alpha = 0.65f))
                                        .padding(horizontal = 12.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = ch.title,
                                            style = MaterialTheme.typography.labelLarge,
                                            fontWeight = FontWeight.Bold,
                                            color = cs.onPrimaryContainer,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        Text(
                                            text = "${ch.startTime} → ${ch.endTime}",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontFamily = StudioMonoFont,
                                            color = cs.onPrimaryContainer.copy(alpha = 0.82f)
                                        )
                                    }
                                    MicroChip(
                                        label = formatDuration((e - s).coerceAtLeast(0L)),
                                        emphasized = true,
                                        monospace = true
                                    )
                                }
                            }
                        }

                        if (state.advancedSettings.healthAuditAndChapterToolsEnabled) {
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(PillShape12)
                                        .background(if (copiedFormat == "ogm") cs.primaryContainer else cs.surfaceContainerHigh)
                                        .clickable {
                                            clipboard.setText(AnnotatedString(MkvCommandBuilder.serializeOgmChapters(state.chapters)))
                                            copiedFormat = "ogm"
                                        }
                                        .padding(vertical = 7.dp),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = if (copiedFormat == "ogm") StudioIcons.Check else StudioIcons.Copy,
                                        contentDescription = null,
                                        tint = if (copiedFormat == "ogm") cs.onPrimaryContainer else cs.onSurfaceVariant,
                                        modifier = Modifier.size(13.dp)
                                    )
                                    Spacer(modifier = Modifier.width(5.dp))
                                    Text(
                                        text = if (copiedFormat == "ogm") "Copied OGM" else "Copy OGM",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = if (copiedFormat == "ogm") cs.onPrimaryContainer else cs.onSurfaceVariant
                                    )
                                }
                                Row(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(PillShape12)
                                        .background(if (copiedFormat == "xml") cs.primaryContainer else cs.surfaceContainerHigh)
                                        .clickable {
                                            clipboard.setText(AnnotatedString(MkvCommandBuilder.serializeChaptersXml(state.chapters)))
                                            copiedFormat = "xml"
                                        }
                                        .padding(vertical = 7.dp),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = if (copiedFormat == "xml") StudioIcons.Check else StudioIcons.Copy,
                                        contentDescription = null,
                                        tint = if (copiedFormat == "xml") cs.onPrimaryContainer else cs.onSurfaceVariant,
                                        modifier = Modifier.size(13.dp)
                                    )
                                    Spacer(modifier = Modifier.width(5.dp))
                                    Text(
                                        text = if (copiedFormat == "xml") "Copied XML" else "Copy XML",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = if (copiedFormat == "xml") cs.onPrimaryContainer else cs.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }
                }
            }

            item(key = "ch_overwrite") {
                OverwriteOriginalRow(
                    checked = state.overwriteOriginal,
                    enabled = canOverwrite,
                    subtitle = if (effectiveOverwrite && state.isDirectFilePath) {
                        "Zero-copy direct chapter write — no full-file rewrite."
                    } else if (effectiveOverwrite) {
                        "Updates chapters directly inside the source MKV."
                    } else {
                        "Writes chapters into a separate MKV copy."
                    },
                    onCheckedChange = onToggleOverwriteOriginal,
                    modifier = Modifier.padding(bottom = 10.dp)
                )
            }

            item(key = "ch_add_form") {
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
                    Column(modifier = Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Add Chapter Marker",
                                style = MaterialTheme.typography.titleMedium,
                                color = cs.onSurface
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                if (state.advancedSettings.healthAuditAndChapterToolsEnabled) {
                                    Row(
                                        modifier = Modifier
                                            .clip(PillShape12)
                                            .background(if (pasteDrawerOpen) cs.primaryContainer else cs.surfaceContainerHigh)
                                            .clickable { pasteDrawerOpen = !pasteDrawerOpen }
                                            .padding(horizontal = 9.dp, vertical = 6.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                                    ) {
                                        Text(
                                            text = "Paste List",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                            color = if (pasteDrawerOpen) cs.onPrimaryContainer else cs.onSurfaceVariant
                                        )
                                    }
                                }
                                Row(
                                    modifier = Modifier
                                        .clip(PillShape12)
                                        .background(cs.secondaryContainer)
                                        .clickable(onClick = onImportChapters)
                                        .padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                                ) {
                                    Icon(StudioIcons.Upload, null, tint = cs.onSecondaryContainer, modifier = Modifier.size(13.dp))
                                    Text(
                                        text = "XML/OGM",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = cs.onSecondaryContainer
                                    )
                                }
                            }
                        }

                        AnimatedVisibility(
                            visible = pasteDrawerOpen && state.advancedSettings.healthAuditAndChapterToolsEnabled,
                            enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(ExpressiveMotion.defaultEffects()),
                            exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(ExpressiveMotion.fastEffects())
                        ) {
                            Column(
                                modifier = Modifier.padding(top = 10.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                OutlinedTextField(
                                    value = pasteTimestampsDraft,
                                    onValueChange = { pasteTimestampsDraft = it },
                                    label = { Text("YouTube / Text Timestamps") },
                                    placeholder = { Text("00:00 Intro\n04:32 Main Scene\n12:15 Finale") },
                                    minLines = 3,
                                    maxLines = 6,
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(14.dp)
                                )
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(
                                        text = "Parse & Import",
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.Bold,
                                        color = cs.onPrimary,
                                        modifier = Modifier
                                            .clip(CircleShape)
                                            .background(cs.primary)
                                            .clickable {
                                                if (pasteTimestampsDraft.isNotBlank()) {
                                                    onImportTimestampsText(pasteTimestampsDraft)
                                                    pasteTimestampsDraft = ""
                                                    pasteDrawerOpen = false
                                                }
                                            }
                                            .padding(horizontal = 14.dp, vertical = 7.dp)
                                    )
                                    Text(
                                        text = "Cancel",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = cs.onSurfaceVariant,
                                        modifier = Modifier
                                            .clip(CircleShape)
                                            .clickable { pasteDrawerOpen = false }
                                            .padding(horizontal = 10.dp, vertical = 7.dp)
                                    )
                                }
                            }
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        StudioTextField(
                            value = newTitle,
                            onValueChange = { newTitle = it },
                            label = "Chapter Title",
                            placeholder = "Opening Scene",
                            modifier = Modifier.weight(1.7f)
                        )
                        StudioOptionPickerField(
                            value = newLang,
                            onValueChange = { newLang = it },
                            label = "Lang",
                            placeholder = "eng",
                            options = ISO_LANGUAGE_OPTIONS,
                            sheetTitle = "Chapter Language (ISO 639-2)",
                            modifier = Modifier.weight(0.9f)
                        )
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        StudioTextField(
                            value = newStart,
                            onValueChange = { newStart = it },
                            label = "Start",
                            monospace = true,
                            modifier = Modifier.weight(1f)
                        )
                        StudioTextField(
                            value = newEnd,
                            onValueChange = { newEnd = it },
                            label = "End",
                            monospace = true,
                            modifier = Modifier.weight(1f)
                        )
                    }

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(PillShape12)
                            .background(cs.primaryContainer)
                            .clickable {
                                onAddChapter(newTitle, newStart, newEnd, newLang)
                            }
                            .padding(vertical = 10.dp),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(StudioIcons.Plus, null, tint = cs.onPrimaryContainer, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "Add Chapter",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold,
                            color = cs.onPrimaryContainer
                        )
                    }
                }
            }

            // Android 16 Segmented Chapter Stack
            itemsIndexed(
                items = state.chapters,
                key = { _, ch -> "chapter_${ch.uid}" },
                contentType = { _, _ -> "chapter_row" }
            ) { idx, ch ->
                val shape = segmentedItemShape(idx, state.chapters.size, outer = 20.dp, inner = 5.dp)
                val highlighted = selectedChapterUid == ch.uid
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = if (idx == 0) 0.dp else 2.5.dp)
                        .clip(shape)
                        .background(if (highlighted) cs.primaryContainer.copy(alpha = 0.35f) else cs.surfaceContainer)
                        .border(1.dp, if (highlighted) cs.primary.copy(alpha = 0.65f) else cardHairlineColor(), shape)
                        .clickable { selectedChapterUid = if (highlighted) null else ch.uid }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    MicroChip(label = String.format(Locale.US, "%02d", idx + 1), emphasized = true, monospace = true)
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = ch.title,
                            style = MaterialTheme.typography.titleMedium,
                            color = cs.onSurface,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "${ch.startTime} → ${ch.endTime} · ${ch.language.uppercase()}",
                            style = MaterialTheme.typography.bodySmall,
                            fontFamily = StudioMonoFont,
                            color = cs.onSurfaceVariant
                        )
                    }
                    Box(
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .expressivePressClickable(pressedScale = 0.90f) { onRemoveChapter(ch.uid) },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(StudioIcons.Trash, "Delete chapter", tint = cs.error, modifier = Modifier.size(15.dp))
                    }
                }
            }
        }

        val isAtBottom = rememberIsAtEndOfList(listState)
        StickyActionBar(
            summaryTitle = "${state.chapters.size} chapter${if (state.chapters.size == 1) "" else "s"}",
            summarySubtitle = if (effectiveOverwrite && state.isDirectFilePath) {
                "Zero-copy direct chapter patch"
            } else if (effectiveOverwrite) {
                "Writes directly to source MKV"
            } else {
                "Writes to a new MKV copy"
            },
            buttonLabel = if (state.chapters.isEmpty()) "Clear Chapters" else "Write Chapters",
            buttonIcon = StudioIcons.Bookmark,
            enabled = state.isMatroskaContainer,
            bottomClearance = bottomNavInset,
            expanded = isAtBottom,
            modifier = Modifier.align(Alignment.BottomCenter),
            onClick = onWriteChapters
        )
    }
}
