package com.mkvstudio.android.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.theme.ExpressiveMotion
import com.mkvstudio.android.ui.theme.LocalStreamPalette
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
    onAddChapter: (title: String, start: String, end: String, lang: String) -> Unit,
    onImportChapters: () -> Unit,
    onRemoveChapter: (Long) -> Unit,
    onToggleOverwriteOriginal: (Boolean) -> Unit,
    onWriteChapters: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current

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
        val capped = if (state.durationSeconds > 0L) rawEnd.coerceAtMost(state.durationSeconds) else rawEnd
        formatChapterTimestamp(capped.coerceAtLeast(startSec + 60L))
    }

    var newTitle by remember(state.chapters.size) { mutableStateOf("Chapter ${state.chapters.size + 1}") }
    var newStart by remember(suggestedStart) { mutableStateOf(suggestedStart) }
    var newEnd by remember(suggestedEnd) { mutableStateOf(suggestedEnd) }
    var newLang by remember { mutableStateOf("eng") }
    var selectedChapterUid by remember(state.activeFilePath) { mutableStateOf<Long?>(null) }

    val canOverwrite = state.isMatroskaContainer &&
        (state.isDirectFilePath || !state.activeFileUri.isNullOrBlank())
    val effectiveOverwrite = state.overwriteOriginal && canOverwrite

    val timelineTotalSec = remember(state.durationSeconds, state.chapters) {
        val maxChapterEnd = state.chapters.maxOfOrNull {
            maxOf(parseTimestampSeconds(it.startTime), parseTimestampSeconds(it.endTime))
        } ?: 0L
        maxOf(state.durationSeconds, maxChapterEnd, 1L)
    }

    Column(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 4.dp, bottom = 14.dp),
            verticalArrangement = Arrangement.spacedBy(0.dp)
        ) {
            if (state.chapters.isNotEmpty()) {
                item(key = "ch_timeline") {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 10.dp)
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
                                text = "Chapter Timeline",
                                style = MaterialTheme.typography.titleMedium,
                                color = cs.onSurface
                            )
                            Text(
                                text = "${state.chapters.size} markers · ${formatDuration(timelineTotalSec)}",
                                style = MaterialTheme.typography.bodySmall,
                                fontFamily = FontFamily.Monospace,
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
                            enter = expandVertically(ExpressiveMotion.fastSpatial()) + fadeIn(ExpressiveMotion.fastEffects()),
                            exit = shrinkVertically(ExpressiveMotion.fastSpatial()) + fadeOut(ExpressiveMotion.fastEffects())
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
                                            fontFamily = FontFamily.Monospace,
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
                    }
                }
            }

            item(key = "ch_overwrite") {
                OverwriteOriginalRow(
                    checked = state.overwriteOriginal,
                    enabled = canOverwrite,
                    subtitle = if (effectiveOverwrite) {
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
                                text = "Import XML/OGM",
                                style = MaterialTheme.typography.labelMedium,
                                color = cs.onSecondaryContainer
                            )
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
                        StudioTextField(
                            value = newLang,
                            onValueChange = { newLang = it },
                            label = "Lang",
                            placeholder = "eng",
                            monospace = true,
                            modifier = Modifier.weight(0.7f)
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
                        Icon(Icons.Rounded.Add, null, tint = cs.onPrimaryContainer, modifier = Modifier.size(16.dp))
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
                key = { _, ch -> "chapter_${ch.uid}" }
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
                            fontFamily = FontFamily.Monospace,
                            color = cs.onSurfaceVariant
                        )
                    }
                    IconButton(
                        onClick = { onRemoveChapter(ch.uid) },
                        modifier = Modifier.size(28.dp)
                    ) {
                        Icon(Icons.Rounded.Delete, "Delete chapter", tint = cs.error, modifier = Modifier.size(16.dp))
                    }
                }
            }
        }

        StickyActionBar(
            summaryTitle = "${state.chapters.size} chapter${if (state.chapters.size == 1) "" else "s"}",
            summarySubtitle = if (effectiveOverwrite) "Writes directly to source MKV" else "Writes to a new MKV copy",
            buttonLabel = if (state.chapters.isEmpty()) "Clear Chapters" else "Write Chapters",
            buttonIcon = StudioIcons.Bookmark,
            enabled = state.isMatroskaContainer,
            bottomClearance = bottomNavInset,
            splitMenuItems = listOf(
                SplitMenuOption(
                    label = "Overwrite Original MKV",
                    subtitle = "Update chapters directly in-place",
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
            onClick = onWriteChapters
        )
    }
}
