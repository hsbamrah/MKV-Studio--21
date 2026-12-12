package com.mkvstudio.android.ui.screens

import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mkvstudio.android.ui.components.*
import com.mkvstudio.android.ui.theme.LocalStreamPalette
import com.mkvstudio.android.viewmodel.MkvStudioUiState

@Composable
fun InspectorScreen(
    state: MkvStudioUiState,
    scrollState: ScrollState,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current
    val clipboard = LocalClipboardManager.current
    val haptic = LocalHapticFeedback.current

    if (state.activeFilePath == null) {
        EmptyToolPlaceholder(
            icon = StudioIcons.Database,
            title = "Container & EBML Inspector",
            subtitle = "Inspect container specs, syntax-colored mkvmerge JSON, and the raw mkvinfo EBML element tree.",
            onOpenFile = onOpenFile
        )
        return
    }

    var viewMode by remember { mutableStateOf("json") }
    var searchQuery by remember { mutableStateOf("") }
    var copiedFeedback by remember { mutableStateOf(false) }

    LaunchedEffect(copiedFeedback) {
        if (copiedFeedback) {
            kotlinx.coroutines.delay(1600)
            copiedFeedback = false
        }
    }

    val rawDisplayText = if (viewMode == "json") {
        state.rawIdentifyJson.ifBlank { "{}" }
    } else {
        state.ebmlTreeDump.ifBlank { "No EBML tree data available." }
    }

    val filteredTextPair = remember(rawDisplayText, searchQuery) {
        val q = searchQuery.trim()
        if (q.isEmpty()) {
            rawDisplayText.take(18000) to null
        } else {
            val matched = rawDisplayText.lineSequence()
                .filter { it.contains(q, ignoreCase = true) }
                .take(220)
                .toList()
            val body = if (matched.isEmpty()) "No matching lines for \"$q\"." else matched.joinToString("\n")
            body to "${matched.size} matches"
        }
    }

    val coloredJson = remember(filteredTextPair.first, sp.isDark) {
        highlightJson(filteredTextPair.first, sp.isDark)
    }

    val videoBytes = remember(state.tracks) { state.tracks.filter { it.type == "video" }.sumOf { it.sizeBytes ?: 0L } }
    val audioBytes = remember(state.tracks) { state.tracks.filter { it.type == "audio" }.sumOf { it.sizeBytes ?: 0L } }
    val subBytes = remember(state.tracks) { state.tracks.filter { it.type == "subtitles" }.sumOf { it.sizeBytes ?: 0L } }
    val attBytes = remember(state.attachments) { state.attachments.sumOf { it.sizeBytes } }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(scrollState)
            .padding(start = 14.dp, end = 14.dp, top = 8.dp, bottom = bottomNavInset + 18.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 2x3 Media Spec Grid + Visual Composition Breakdown
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(CardShape24)
                .background(cs.surfaceContainer)
                .border(1.dp, cardHairlineColor(), CardShape24)
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = "Container Specification",
                style = MaterialTheme.typography.titleMedium,
                color = cs.onSurface
            )
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SpecTile("Container", state.containerType.ifBlank { "—" }, Modifier.weight(1f))
                SpecTile("Duration", formatDuration(state.durationSeconds), Modifier.weight(1f))
                SpecTile("File Size", formatBytes(state.fileSizeBytes), Modifier.weight(1f))
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SpecTile("Tracks", state.tracks.size.toString(), Modifier.weight(1f))
                SpecTile("Attachments", state.attachments.size.toString(), Modifier.weight(1f))
                SpecTile("Chapters", maxOf(state.sourceChapterCount, state.chapters.size).toString(), Modifier.weight(1f))
            }
            ContainerCompositionBar(
                videoBytes = videoBytes,
                audioBytes = audioBytes,
                subtitleBytes = subBytes,
                attachmentBytes = attBytes
            )
            if (state.muxingApp.isNotBlank() || state.writingApp.isNotBlank()) {
                Text(
                    text = listOfNotNull(
                        state.muxingApp.takeIf { it.isNotBlank() }?.let { "Muxer: $it" },
                        state.writingApp.takeIf { it.isNotBlank() }?.let { "Writer: $it" }
                    ).joinToString("  ·  "),
                    style = MaterialTheme.typography.bodySmall,
                    color = cs.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }

        // Connected Morphing ButtonGroup + One-Tap Copy Bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            ExpressiveConnectedButtonGroup(
                items = listOf("Identify JSON", "EBML Tree"),
                selectedIndex = if (viewMode == "json") 0 else 1,
                onSelect = { idx -> viewMode = if (idx == 0) "json" else "ebml" },
                modifier = Modifier.weight(1f)
            )
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(20.dp))
                    .background(if (copiedFeedback) cs.primaryContainer else cs.surfaceContainerHigh)
                    .border(1.dp, cardHairlineColor(), RoundedCornerShape(20.dp))
                    .clickable {
                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        clipboard.setText(AnnotatedString(rawDisplayText))
                        copiedFeedback = true
                    }
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                Icon(
                    imageVector = StudioIcons.Copy,
                    contentDescription = "Copy",
                    tint = if (copiedFeedback) cs.onPrimaryContainer else cs.onSurfaceVariant,
                    modifier = Modifier.size(14.dp)
                )
                Text(
                    text = if (copiedFeedback) "Copied" else "Copy",
                    style = MaterialTheme.typography.labelMedium,
                    color = if (copiedFeedback) cs.onPrimaryContainer else cs.onSurfaceVariant
                )
            }
        }

        // Material 3 Expressive Instant Search Pill
        ExpressiveSearchPill(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = "Filter codec, language, HDR, UID...",
            matchSummary = filteredTextPair.second
        )

        // Syntax-Colored JSON or EBML Code Surface
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(CardShape20)
                .background(cs.surfaceContainerLow)
                .border(1.dp, cardHairlineColor(), CardShape20)
                .horizontalScroll(rememberScrollState())
                .padding(14.dp)
        ) {
            if (viewMode == "json") {
                Text(
                    text = coloredJson,
                    fontFamily = FontFamily.Monospace,
                    fontSize = 11.sp,
                    lineHeight = 16.sp
                )
            } else {
                Text(
                    text = filteredTextPair.first,
                    fontFamily = FontFamily.Monospace,
                    fontSize = 11.sp,
                    lineHeight = 16.sp,
                    color = cs.onSurface
                )
            }
        }
    }
}

@Composable
private fun SpecTile(label: String, value: String, modifier: Modifier = Modifier) {
    val cs = MaterialTheme.colorScheme
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(cs.surfaceContainerLow)
            .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
            .padding(horizontal = 10.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = cs.onSurfaceVariant,
            maxLines = 1
        )
        Text(
            text = value,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = cs.onSurface,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

private fun highlightJson(source: String, isDark: Boolean): AnnotatedString {
    val keyColor = if (isDark) Color(0xFF7CB8FF) else Color(0xFF1D4ED8)
    val strColor = if (isDark) Color(0xFF4ADE80) else Color(0xFF047857)
    val numColor = if (isDark) Color(0xFFFBBF24) else Color(0xFFB45309)
    val boolColor = if (isDark) Color(0xFFC084FC) else Color(0xFF7E22CE)
    val punctColor = if (isDark) Color(0xFF94A3B8) else Color(0xFF64748B)

    val tokenRegex = Regex("""("([^"\\]|\\.)*"\s*:)|("([^"\\]|\\.)*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|(\btrue\b|\bfalse\b|\bnull\b)""")

    return buildAnnotatedString {
        var lastIdx = 0
        tokenRegex.findAll(source).forEach { match ->
            if (match.range.first > lastIdx) {
                withStyle(SpanStyle(color = punctColor)) {
                    append(source.substring(lastIdx, match.range.first))
                }
            }
            val token = match.value
            val color = when {
                match.groups[1] != null -> keyColor
                match.groups[3] != null -> strColor
                match.groups[5] != null -> numColor
                match.groups[6] != null -> boolColor
                else -> punctColor
            }
            withStyle(SpanStyle(color = color)) {
                append(token)
            }
            lastIdx = match.range.last + 1
        }
        if (lastIdx < source.length) {
            withStyle(SpanStyle(color = punctColor)) {
                append(source.substring(lastIdx))
            }
        }
    }
}
