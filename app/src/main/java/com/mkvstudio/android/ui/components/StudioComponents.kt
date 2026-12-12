package com.mkvstudio.android.ui.components

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.GenericShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.asComposePath
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mkvstudio.android.ui.theme.ExpressiveMotion
import com.mkvstudio.android.ui.theme.LocalHapticsEnabled
import com.mkvstudio.android.ui.theme.LocalStreamPalette
import com.mkvstudio.android.ui.theme.StudioBodyFont
import com.mkvstudio.android.ui.theme.StudioMonoFont
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.util.Locale
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

val CardShape24 = RoundedCornerShape(24.dp)
val CardShape20 = RoundedCornerShape(20.dp)
val CardShape18 = RoundedCornerShape(18.dp)
val PillShape16 = RoundedCornerShape(16.dp)
val PillShape12 = RoundedCornerShape(12.dp)
val ChipShape10 = RoundedCornerShape(8.dp)
val CheckBoxShape = RoundedCornerShape(6.dp)

/**
 * Material 3 Expressive organic geometric shapes (SoftBurst / Cookie, Clover, Rounded Diamond).
 */
fun softBurstShape(lobes: Int = 10, depth: Float = 0.085f): Shape = GenericShape { size, _ ->
    val cx = size.width / 2f
    val cy = size.height / 2f
    val baseR = minOf(cx, cy) * (1f - depth)
    val steps = 96
    for (i in 0..steps) {
        val theta = (i.toDouble() / steps.toDouble()) * 2.0 * PI
        val r = baseR * (1f + depth * cos(lobes * theta).toFloat())
        val x = cx + r * cos(theta).toFloat()
        val y = cy + r * sin(theta).toFloat()
        if (i == 0) moveTo(x, y) else lineTo(x, y)
    }
    close()
}

val ExpressiveCloverShape: Shape = softBurstShape(lobes = 4, depth = 0.12f)
val ExpressiveCookieShape: Shape = softBurstShape(lobes = 8, depth = 0.085f)
val ExpressiveSoftBurstShape: Shape = softBurstShape(lobes = 10, depth = 0.08f)
val ExpressiveDiamondShape: Shape = GenericShape { size, _ ->
    val w = size.width
    val h = size.height
    val insetX = w * (4.2f / 24f)
    val insetY = h * (4.2f / 24f)
    val corner = minOf(w, h) * (4.2f / 24f)
    val nativePath = android.graphics.Path().apply {
        addRoundRect(
            insetX,
            insetY,
            w - insetX,
            h - insetY,
            corner,
            corner,
            android.graphics.Path.Direction.CW
        )
        val matrix = android.graphics.Matrix()
        matrix.setRotate(45f, w / 2f, h / 2f)
        transform(matrix)
    }
    addPath(nativePath.asComposePath())
}

@Composable
fun rememberExpressiveHaptic(): () -> Unit {
    val haptic = LocalHapticFeedback.current
    val enabled = LocalHapticsEnabled.current
    return remember(haptic, enabled) {
        {
            if (enabled) {
                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
            }
        }
    }
}

/**
 * Android 16 / Material 3 Expressive segmented card stack geometry:
 * outer corners stay generous (22dp) while adjacent inner seams tighten to 5dp.
 */
fun segmentedItemShape(
    index: Int,
    count: Int,
    outer: Dp = 22.dp,
    inner: Dp = 5.dp
): RoundedCornerShape = when {
    count <= 1 -> RoundedCornerShape(outer)
    index <= 0 -> RoundedCornerShape(topStart = outer, topEnd = outer, bottomStart = inner, bottomEnd = inner)
    index >= count - 1 -> RoundedCornerShape(topStart = inner, topEnd = inner, bottomStart = outer, bottomEnd = outer)
    else -> RoundedCornerShape(inner)
}

fun formatBytes(bytes: Long): String {
    if (bytes <= 0L) return "0 B"
    if (bytes < 1024L) return "$bytes B"
    val kb = bytes / 1024.0
    if (kb < 1024.0) return String.format(Locale.US, "%.0f KB", kb)
    val mb = kb / 1024.0
    if (mb < 1024.0) return String.format(Locale.US, "%.1f MB", mb)
    return String.format(Locale.US, "%.2f GB", mb / 1024.0)
}

fun formatDuration(totalSec: Long): String {
    if (totalSec <= 0L) return "00:00:00"
    val h = totalSec / 3600
    val m = (totalSec % 3600) / 60
    val s = totalSec % 60
    return String.format(Locale.US, "%02d:%02d:%02d", h, m, s)
}

fun formatElapsedMs(ms: Long): String {
    val sec = ms / 1000.0
    return when {
        sec < 60.0 -> String.format(Locale.US, "%.1fs", sec)
        sec < 3600.0 -> {
            val m = (sec / 60).toInt()
            val s = (sec % 60).toInt()
            "${m}m ${String.format(Locale.US, "%02d", s)}s"
        }
        else -> {
            val h = (sec / 3600).toInt()
            val m = ((sec % 3600) / 60).toInt()
            "${h}h ${m}m"
        }
    }
}

@Composable
fun cardHairlineColor(): Color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.36f)

/**
 * Minimal architectural M-Stream logo mark matching the adaptive launcher icon.
 */
@Composable
fun StudioLogoMark(
    size: Dp = 30.dp,
    modifier: Modifier = Modifier
) {
    val cs = MaterialTheme.colorScheme
    val accent = cs.primary
    Canvas(modifier = modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height
        val radius = w * (8.5f / 32f)

        drawRoundRect(
            brush = Brush.linearGradient(
                colors = listOf(Color(0xFF151C2B), Color(0xFF090D16)),
                start = Offset(0f, 0f),
                end = Offset(w, h)
            ),
            cornerRadius = CornerRadius(radius, radius)
        )
        drawRoundRect(
            color = Color.White.copy(alpha = 0.14f),
            cornerRadius = CornerRadius(radius, radius),
            style = Stroke(width = w * (1f / 32f))
        )

        // Exact M-Stream vector proportions matching StudioLogoSvg (viewBox 32x32)
        val mPath = Path().apply {
            moveTo(w * (8.5f / 32f), h * (21.5f / 32f))
            lineTo(w * (8.5f / 32f), h * (9.2f / 32f))
            lineTo(w * (16f / 32f), h * (16.2f / 32f))
            lineTo(w * (23.5f / 32f), h * (9.2f / 32f))
            lineTo(w * (23.5f / 32f), h * (21.5f / 32f))
        }
        drawPath(
            path = mPath,
            color = Color(0xFFF8FAFC),
            style = Stroke(
                width = w * (3.1f / 32f),
                cap = StrokeCap.Round,
                join = StrokeJoin.Round
            )
        )

        val barY = h * (25.2f / 32f)
        drawLine(
            color = accent,
            start = Offset(w * (10f / 32f), barY),
            end = Offset(w * (22f / 32f), barY),
            strokeWidth = w * (2.4f / 32f),
            cap = StrokeCap.Round
        )
    }
}

/**
 * Safely decodes a local image path on Dispatchers.IO with downsampling to prevent OOM on 4K cover art.
 */
@Composable
fun CoverThumbnail(
    path: String?,
    width: Dp = 44.dp,
    height: Dp = 60.dp,
    modifier: Modifier = Modifier
) {
    val cs = MaterialTheme.colorScheme
    var bitmap by remember(path) { mutableStateOf<ImageBitmap?>(null) }

    LaunchedEffect(path) {
        bitmap = if (path.isNullOrBlank()) {
            null
        } else {
            withContext(Dispatchers.IO) {
                runCatching {
                    val file = File(path)
                    if (!file.exists() || file.length() <= 0L) return@runCatching null
                    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                    BitmapFactory.decodeFile(path, bounds)
                    val maxDim = maxOf(bounds.outWidth, bounds.outHeight)
                    var sample = 1
                    while (maxDim / sample > 360) sample *= 2
                    val opts = BitmapFactory.Options().apply { inSampleSize = sample }
                    BitmapFactory.decodeFile(path, opts)?.asImageBitmap()
                }.getOrNull()
            }
        }
    }

    Box(
        modifier = modifier
            .size(width = width, height = height)
            .clip(RoundedCornerShape(10.dp))
            .background(cs.surfaceContainerHigh)
            .border(1.dp, cardHairlineColor(), RoundedCornerShape(10.dp)),
        contentAlignment = Alignment.Center
    ) {
        val img = bitmap
        if (img != null) {
            Image(
                bitmap = img,
                contentDescription = "Cover art",
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        } else {
            Icon(
                imageVector = StudioIcons.Image,
                contentDescription = null,
                tint = cs.onSurfaceVariant.copy(alpha = 0.65f),
                modifier = Modifier.size(18.dp)
            )
        }
    }
}

@Composable
fun StreamTypeBadge(
    type: String,
    modifier: Modifier = Modifier,
    size: Dp = 32.dp
) {
    val sp = LocalStreamPalette.current
    val normalized = type.lowercase()
    val (bg, fg, icon) = when (normalized) {
        "video" -> Triple(sp.videoBg, sp.videoFg, StudioIcons.Video)
        "audio" -> Triple(sp.audioBg, sp.audioFg, StudioIcons.Audio)
        "attachment" -> Triple(sp.attachmentBg, sp.attachmentFg, StudioIcons.Paperclip)
        else -> Triple(sp.subtitleBg, sp.subtitleFg, StudioIcons.Subtitles)
    }
    val shape: Shape = when (normalized) {
        "video" -> RoundedCornerShape(11.dp)
        "audio" -> ExpressiveCloverShape
        "attachment" -> ExpressiveCookieShape
        else -> ExpressiveDiamondShape
    }
    Box(
        modifier = modifier
            .size(size)
            .clip(shape)
            .background(bg),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = type,
            tint = fg,
            modifier = Modifier.size(size * 0.50f)
        )
    }
}

/**
 * Material 3 Expressive scalloped SoftBurst badge (for job completion celebration or hero emblem halo).
 */
@Composable
fun ExpressiveSoftBurstBadge(
    containerColor: Color,
    contentColor: Color,
    size: Dp = 32.dp,
    rotateSlowly: Boolean = false,
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.(Color) -> Unit
) {
    val rotation = if (rotateSlowly) {
        val inf = rememberInfiniteTransition(label = "SoftBurstSpin")
        val deg by inf.animateFloat(
            initialValue = 0f,
            targetValue = 360f,
            animationSpec = infiniteRepeatable(
                animation = tween(durationMillis = 18000, easing = LinearEasing),
                repeatMode = RepeatMode.Restart
            ),
            label = "SoftBurstAngle"
        )
        deg
    } else 0f

    Box(
        modifier = modifier.size(size),
        contentAlignment = Alignment.Center
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .rotate(rotation)
                .clip(ExpressiveSoftBurstShape)
                .background(containerColor)
        )
        content(contentColor)
    }
}

/**
 * Android 16 Wallpaper & Style 3-tone palette swatch circle.
 */
@Composable
fun ExpressiveTriToneSwatch(
    primary: Color,
    secondary: Color,
    tertiary: Color,
    selected: Boolean,
    size: Dp = 32.dp,
    modifier: Modifier = Modifier
) {
    val scale by animateFloatAsState(
        targetValue = if (selected) 1.08f else 1f,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "SwatchScale"
    )
    Canvas(
        modifier = modifier
            .size(size)
            .scale(scale)
            .clip(CircleShape)
    ) {
        val diameter = minOf(this.size.width, this.size.height)
        val arcSize = Size(diameter, diameter)
        drawArc(
            color = primary,
            startAngle = 180f,
            sweepAngle = 180f,
            useCenter = true,
            size = arcSize
        )
        drawArc(
            color = secondary,
            startAngle = 90f,
            sweepAngle = 90f,
            useCenter = true,
            size = arcSize
        )
        drawArc(
            color = tertiary,
            startAngle = 0f,
            sweepAngle = 90f,
            useCenter = true,
            size = arcSize
        )
    }
}

/**
 * Material 3 Expressive full-pill search bar for instant Inspector filtering.
 */
@Composable
fun ExpressiveSearchPill(
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String,
    matchSummary: String? = null,
    modifier: Modifier = Modifier
) {
    val cs = MaterialTheme.colorScheme
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(CircleShape)
            .background(cs.surfaceContainerHigh)
            .border(1.dp, cardHairlineColor(), CircleShape)
            .padding(horizontal = 14.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Icon(
            imageVector = StudioIcons.Search,
            contentDescription = null,
            tint = cs.primary,
            modifier = Modifier.size(16.dp)
        )
        Box(modifier = Modifier.weight(1f)) {
            if (value.isEmpty()) {
                Text(
                    text = placeholder,
                    style = MaterialTheme.typography.bodySmall,
                    color = cs.onSurfaceVariant.copy(alpha = 0.72f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            BasicTextField(
                value = value,
                onValueChange = onValueChange,
                singleLine = true,
                textStyle = TextStyle(
                    color = cs.onSurface,
                    fontSize = 12.sp,
                    fontFamily = StudioMonoFont,
                    fontWeight = FontWeight.Medium
                ),
                cursorBrush = SolidColor(cs.primary),
                modifier = Modifier.fillMaxWidth()
            )
        }
        if (!matchSummary.isNullOrBlank()) {
            Text(
                text = matchSummary,
                style = MaterialTheme.typography.labelSmall,
                color = cs.primary,
                maxLines = 1
            )
        }
        if (value.isNotEmpty()) {
            Box(
                modifier = Modifier
                    .size(22.dp)
                    .clip(CircleShape)
                    .background(cs.surfaceContainer)
                    .clickable { onValueChange("") },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = StudioIcons.Close,
                    contentDescription = "Clear search",
                    tint = cs.onSurfaceVariant,
                    modifier = Modifier.size(12.dp)
                )
            }
        }
    }
}

@Composable
fun streamAccentColor(type: String): Color {
    val sp = LocalStreamPalette.current
    return when (type.lowercase()) {
        "video" -> sp.videoFg
        "audio" -> sp.audioFg
        else -> sp.subtitleFg
    }
}

@Composable
fun MicroChip(
    label: String,
    modifier: Modifier = Modifier,
    emphasized: Boolean = false,
    tintBg: Color? = null,
    tintFg: Color? = null,
    monospace: Boolean = false
) {
    val cs = MaterialTheme.colorScheme
    val bg = tintBg ?: if (emphasized) cs.primaryContainer else cs.surfaceContainerHigh
    val fg = tintFg ?: if (emphasized) cs.onPrimaryContainer else cs.onSurfaceVariant
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(6.dp))
            .background(bg)
            .padding(horizontal = 6.dp, vertical = 2.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall.copy(
                fontFamily = if (monospace) StudioMonoFont else StudioBodyFont,
                fontWeight = if (emphasized) FontWeight.Bold else FontWeight.SemiBold,
                fontSize = 9.5.sp
            ),
            color = fg,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

/**
 * Fast, dependency-free vibrant accent sampler for dynamic cover-art ambient hero tinting.
 */
fun extractDominantColor(bitmap: Bitmap): Color? {
    val w = bitmap.width
    val h = bitmap.height
    if (w <= 0 || h <= 0) return null
    val stepX = (w / 24).coerceAtLeast(1)
    val stepY = (h / 24).coerceAtLeast(1)
    val hsv = FloatArray(3)
    var bestScore = 0f
    var bestColor: Int? = null
    var sumR = 0L
    var sumG = 0L
    var sumB = 0L
    var count = 0L

    var y = 0
    while (y < h) {
        var x = 0
        while (x < w) {
            val px = bitmap.getPixel(x, y)
            val r = android.graphics.Color.red(px)
            val g = android.graphics.Color.green(px)
            val b = android.graphics.Color.blue(px)
            sumR += r
            sumG += g
            sumB += b
            count++
            android.graphics.Color.RGBToHSV(r, g, b, hsv)
            val sat = hsv[1]
            val bri = hsv[2]
            if (sat > 0.22f && bri in 0.22f..0.92f) {
                val score = sat * sat * (0.45f + 0.55f * bri)
                if (score > bestScore) {
                    bestScore = score
                    bestColor = px
                }
            }
            x += stepX
        }
        y += stepY
    }

    val chosen = bestColor ?: if (count > 0L) {
        android.graphics.Color.rgb((sumR / count).toInt(), (sumG / count).toInt(), (sumB / count).toInt())
    } else return null

    android.graphics.Color.colorToHSV(chosen, hsv)
    hsv[1] = hsv[1].coerceIn(0.35f, 0.85f)
    hsv[2] = hsv[2].coerceIn(0.45f, 0.88f)
    return Color(android.graphics.Color.HSVToColor(hsv))
}

@Composable
fun rememberCoverAmbientColor(path: String?): Color? {
    var accent by remember(path) { mutableStateOf<Color?>(null) }
    LaunchedEffect(path) {
        accent = if (path.isNullOrBlank()) {
            null
        } else {
            withContext(Dispatchers.IO) {
                runCatching {
                    val file = File(path)
                    if (!file.exists() || file.length() <= 0L) return@runCatching null
                    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                    BitmapFactory.decodeFile(path, bounds)
                    val maxDim = maxOf(bounds.outWidth, bounds.outHeight)
                    var sample = 1
                    while (maxDim / sample > 96) sample *= 2
                    val opts = BitmapFactory.Options().apply { inSampleSize = sample }
                    val bmp = BitmapFactory.decodeFile(path, opts) ?: return@runCatching null
                    try {
                        extractDominantColor(bmp)
                    } finally {
                        bmp.recycle()
                    }
                }.getOrNull()
            }
        }
    }
    return accent
}

/**
 * Material 3 Expressive Wavy Linear Progress Indicator:
 * Continuous sinusoidal active wave that flattens smoothly at 100%, with crisp remaining track.
 */
@Composable
fun ExpressiveWavyProgressIndicator(
    progress: Float?,
    modifier: Modifier = Modifier,
    color: Color = MaterialTheme.colorScheme.primary,
    trackColor: Color = MaterialTheme.colorScheme.surfaceContainerHigh,
    waveAmplitude: Dp = 2.8.dp,
    wavelength: Dp = 20.dp,
    strokeWidth: Dp = 3.6.dp
) {
    val infinite = rememberInfiniteTransition(label = "WavyProgress")
    val phase by infinite.animateFloat(
        initialValue = 0f,
        targetValue = (2.0 * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1050, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "WavePhase"
    )
    val indeterminateSweep by infinite.animateFloat(
        initialValue = -0.35f,
        targetValue = 1.05f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1450, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "WaveSweep"
    )
    val targetProg = progress?.coerceIn(0f, 1f) ?: 0.35f
    val smoothProg by animateFloatAsState(
        targetValue = targetProg,
        animationSpec = ExpressiveMotion.defaultSpatial(),
        label = "WavySmoothProg"
    )
    val ampFactor by animateFloatAsState(
        targetValue = if (progress != null && progress >= 0.995f) 0f else 1f,
        animationSpec = ExpressiveMotion.defaultEffects(),
        label = "WaveFlatten"
    )

    Canvas(
        modifier = modifier
            .fillMaxWidth()
            .height((waveAmplitude * 2 + strokeWidth + 2.dp))
    ) {
        val centerY = size.height / 2f
        val strokePx = strokeWidth.toPx()
        val ampPx = waveAmplitude.toPx() * ampFactor
        val lambdaPx = wavelength.toPx().coerceAtLeast(8f)
        val gapPx = strokePx * 1.4f

        val startX = if (progress != null) strokePx / 2f else (indeterminateSweep * size.width).coerceIn(strokePx / 2f, size.width)
        val endX = if (progress != null) {
            (smoothProg * size.width).coerceIn(strokePx / 2f, size.width - strokePx / 2f)
        } else {
            ((indeterminateSweep + 0.36f) * size.width).coerceIn(strokePx / 2f, size.width - strokePx / 2f)
        }

        // Remaining straight track ahead of wave
        if (progress != null) {
            val trackStart = (endX + gapPx).coerceAtLeast(strokePx / 2f)
            if (trackStart < size.width - strokePx / 2f) {
                drawLine(
                    color = trackColor,
                    start = Offset(trackStart, centerY),
                    end = Offset(size.width - strokePx / 2f, centerY),
                    strokeWidth = strokePx,
                    cap = StrokeCap.Round
                )
            }
        } else {
            drawLine(
                color = trackColor,
                start = Offset(strokePx / 2f, centerY),
                end = Offset(size.width - strokePx / 2f, centerY),
                strokeWidth = strokePx,
                cap = StrokeCap.Round
            )
        }

        // Active sinusoidal wave path
        if (endX > startX + 1f) {
            val path = Path()
            val step = 3.5f
            var x = startX
            var first = true
            while (x <= endX) {
                val edgeTaper = ((endX - x) / (lambdaPx * 0.45f)).coerceIn(0f, 1f)
                val y = centerY + sin(((x / lambdaPx) * 2.0 * PI) - phase).toFloat() * ampPx * edgeTaper
                if (first) {
                    path.moveTo(x, y)
                    first = false
                } else {
                    path.lineTo(x, y)
                }
                x += step
            }
            path.lineTo(endX, centerY)
            drawPath(
                path = path,
                color = color,
                style = Stroke(
                    width = strokePx,
                    cap = StrokeCap.Round,
                    join = StrokeJoin.Round
                )
            )
        }
    }
}

/**
 * Material 3 Expressive Contained Shape-Morphing Loading Indicator:
 * Smoothly rotates & morphs organic 4-lobe clover <-> squircle <-> 6-scallop cookie inside a soft badge.
 */
@Composable
fun ExpressiveMorphingLoader(
    size: Dp = 26.dp,
    modifier: Modifier = Modifier,
    containerColor: Color = MaterialTheme.colorScheme.primaryContainer,
    contentColor: Color = MaterialTheme.colorScheme.primary
) {
    val infinite = rememberInfiniteTransition(label = "MorphingLoader")
    val angle by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2400, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "MorphAngle"
    )
    val morphPhase by infinite.animateFloat(
        initialValue = 0f,
        targetValue = (2.0 * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1900, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "MorphShape"
    )

    Box(
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(containerColor),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.fillMaxSize(0.66f)) {
            val cx = this.size.width / 2f
            val cy = this.size.height / 2f
            val baseR = minOf(cx, cy) * 0.80f
            val blend = (sin(morphPhase) + 1f) / 2f // 0..1 morph between 4-lobe clover and 6-scallop cookie
            val amp4 = 0.20f * (1f - blend)
            val amp6 = 0.16f * blend
            val path = Path()
            val steps = 48
            for (i in 0..steps) {
                val theta = (i.toDouble() / steps) * 2.0 * PI
                val r = baseR * (1.0 + amp4 * cos(4.0 * theta) + amp6 * cos(6.0 * theta)).toFloat()
                val px = cx + r * cos(theta).toFloat()
                val py = cy + r * sin(theta).toFloat()
                if (i == 0) path.moveTo(px, py) else path.lineTo(px, py)
            }
            path.close()
            rotate(degrees = angle, pivot = Offset(cx, cy)) {
                drawPath(path = path, color = contentColor)
            }
        }
    }
}

/**
 * Material 3 Expressive Connected Morphing Button Group:
 * Tight 5dp inner seams, 20dp outer ends, while the selected segment springs wider & morphs to a full pill.
 */
@Composable
fun ExpressiveConnectedButtonGroup(
    items: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    icons: List<ImageVector?> = emptyList()
) {
    val cs = MaterialTheme.colorScheme
    val haptic = LocalHapticFeedback.current
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(2.5.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        items.forEachIndexed { idx, label ->
            val selected = idx == selectedIndex
            val isFirst = idx == 0
            val isLast = idx == items.lastIndex

            val itemWeight by animateFloatAsState(
                targetValue = if (selected) 1.16f else 0.94f,
                animationSpec = ExpressiveMotion.fastSpatial(),
                label = "ConnBtnWeight_$idx"
            )
            val startRadius by animateDpAsState(
                targetValue = if (selected || isFirst) 20.dp else 5.dp,
                animationSpec = ExpressiveMotion.fastSpatial(),
                label = "ConnBtnStartR_$idx"
            )
            val endRadius by animateDpAsState(
                targetValue = if (selected || isLast) 20.dp else 5.dp,
                animationSpec = ExpressiveMotion.fastSpatial(),
                label = "ConnBtnEndR_$idx"
            )
            val bg by animateColorAsState(
                targetValue = if (selected) cs.secondaryContainer else cs.surfaceContainerHigh,
                animationSpec = ExpressiveMotion.defaultEffects(),
                label = "ConnBtnBg_$idx"
            )
            val fg by animateColorAsState(
                targetValue = if (selected) cs.onSecondaryContainer else cs.onSurfaceVariant,
                animationSpec = ExpressiveMotion.defaultEffects(),
                label = "ConnBtnFg_$idx"
            )
            val shape = RoundedCornerShape(
                topStart = startRadius,
                bottomStart = startRadius,
                topEnd = endRadius,
                bottomEnd = endRadius
            )
            val icon = icons.getOrNull(idx)

            Row(
                modifier = Modifier
                    .weight(itemWeight)
                    .clip(shape)
                    .background(bg)
                    .border(
                        width = 1.dp,
                        color = if (selected) cs.primary.copy(alpha = 0.28f) else cardHairlineColor(),
                        shape = shape
                    )
                    .clickable {
                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        onSelect(idx)
                    }
                    .padding(horizontal = 8.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (icon != null) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = fg,
                        modifier = Modifier.size(13.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                }
                Text(
                    text = label,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                    color = fg,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}

data class SplitMenuOption(
    val label: String,
    val subtitle: String? = null,
    val selected: Boolean = false,
    val enabled: Boolean = true,
    val onClick: () -> Unit
)

/**
 * Material 3 Expressive SplitButton:
 * Primary action pill + 2dp gap + attached chevron pill that morphs into a circle when expanded.
 */
@Composable
fun ExpressiveSplitButton(
    label: String,
    icon: ImageVector,
    enabled: Boolean,
    menuItems: List<SplitMenuOption>,
    onPrimaryClick: () -> Unit,
    modifier: Modifier = Modifier,
    isError: Boolean = false
) {
    val cs = MaterialTheme.colorScheme
    val haptic = LocalHapticFeedback.current
    var menuExpanded by remember { mutableStateOf(false) }

    val bg = when {
        !enabled -> cs.surfaceContainerHigh
        isError -> cs.errorContainer
        else -> cs.primary
    }
    val fg = when {
        !enabled -> cs.onSurfaceVariant.copy(alpha = 0.5f)
        isError -> cs.onErrorContainer
        else -> cs.onPrimary
    }

    val chevronInnerCorner by animateDpAsState(
        targetValue = if (menuExpanded) 24.dp else 6.dp,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "SplitChevronCorner"
    )
    val chevronRotation by animateFloatAsState(
        targetValue = if (menuExpanded) 180f else 0f,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "SplitChevronRotate"
    )

    val leadingShape = RoundedCornerShape(topStart = 24.dp, bottomStart = 24.dp, topEnd = 6.dp, bottomEnd = 6.dp)
    val trailingShape = RoundedCornerShape(
        topStart = chevronInnerCorner,
        bottomStart = chevronInnerCorner,
        topEnd = 24.dp,
        bottomEnd = 24.dp
    )

    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(2.dp)
    ) {
        Row(
            modifier = Modifier
                .clip(leadingShape)
                .background(bg)
                .clickable(enabled = enabled) {
                    haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                    onPrimaryClick()
                }
                .padding(start = 15.dp, end = 12.dp, top = 11.dp, bottom = 11.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = fg,
                modifier = Modifier.size(16.dp)
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.Bold,
                color = fg,
                maxLines = 1
            )
        }

        Box {
            Box(
                modifier = Modifier
                    .clip(trailingShape)
                    .background(if (enabled) bg else cs.surfaceContainerHigh)
                    .clickable {
                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        menuExpanded = !menuExpanded
                    }
                    .padding(horizontal = 11.dp, vertical = 11.dp),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = StudioIcons.ChevronDown,
                    contentDescription = "Output options",
                    tint = if (enabled) fg else cs.onSurfaceVariant,
                    modifier = Modifier
                        .size(16.dp)
                        .rotate(chevronRotation)
                )
            }

            DropdownMenu(
                expanded = menuExpanded,
                onDismissRequest = { menuExpanded = false },
                shape = RoundedCornerShape(18.dp),
                containerColor = cs.surfaceContainerHigh
            ) {
                menuItems.forEach { opt ->
                    DropdownMenuItem(
                        enabled = opt.enabled,
                        text = {
                            Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                                Text(
                                    text = opt.label,
                                    style = MaterialTheme.typography.labelLarge,
                                    color = if (opt.selected) cs.primary else cs.onSurface
                                )
                                if (!opt.subtitle.isNullOrBlank()) {
                                    Text(
                                        text = opt.subtitle,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = cs.onSurfaceVariant
                                    )
                                }
                            }
                        },
                        trailingIcon = if (opt.selected) {
                            {
                                Icon(
                                    imageVector = StudioIcons.Check,
                                    contentDescription = null,
                                    tint = cs.primary,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        } else null,
                        onClick = {
                            menuExpanded = false
                            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                            opt.onClick()
                        }
                    )
                }
            }
        }
    }
}

/**
 * Multi-colored visual Container Composition Breakdown Bar (Video · Audio · Subtitles · Attachments).
 */
@Composable
fun ContainerCompositionBar(
    videoBytes: Long,
    audioBytes: Long,
    subtitleBytes: Long,
    attachmentBytes: Long,
    modifier: Modifier = Modifier
) {
    val sp = LocalStreamPalette.current
    val cs = MaterialTheme.colorScheme
    val total = videoBytes + audioBytes + subtitleBytes + attachmentBytes
    if (total <= 0L) return

    data class Slice(val label: String, val bytes: Long, val color: Color)
    val slices = listOf(
        Slice("Video", videoBytes, sp.videoFg),
        Slice("Audio", audioBytes, sp.audioFg),
        Slice("Subs", subtitleBytes, sp.subtitleFg),
        Slice("Att", attachmentBytes, sp.attachmentFg)
    ).filter { it.bytes > 0L }

    if (slices.isEmpty()) return

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(8.dp)
                .clip(CircleShape)
                .background(cs.surfaceContainerLow),
            horizontalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            slices.forEach { s ->
                val weight = (s.bytes.toFloat() / total.toFloat()).coerceAtLeast(0.025f)
                Box(
                    modifier = Modifier
                        .weight(weight)
                        .fillMaxHeight()
                        .clip(RoundedCornerShape(4.dp))
                        .background(s.color)
                )
            }
        }
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            slices.forEach { s ->
                val pct = ((s.bytes * 100.0) / total).coerceIn(0.0, 100.0)
                val pctText = if (pct < 1.0) "<1%" else String.format(Locale.US, "%.0f%%", pct)
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(7.dp)
                            .clip(CircleShape)
                            .background(s.color)
                    )
                    Text(
                        text = "${s.label} $pctText",
                        style = MaterialTheme.typography.labelSmall,
                        color = cs.onSurfaceVariant,
                        maxLines = 1
                    )
                }
            }
        }
    }
}

@Composable
fun StudioAccordionCard(
    title: String,
    badge: String,
    icon: ImageVector,
    expanded: Boolean,
    onToggle: () -> Unit,
    modifier: Modifier = Modifier,
    badgeHighlighted: Boolean = false,
    content: @Composable ColumnScope.() -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val haptic = LocalHapticFeedback.current
    val rotation by animateFloatAsState(
        targetValue = if (expanded) 180f else 0f,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "AccordionChevron"
    )
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(CardShape20)
            .background(cs.surfaceContainer)
            .border(1.dp, cardHairlineColor(), CardShape20)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clickable {
                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    onToggle()
                }
                .padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(30.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(cs.surfaceContainerHigh),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = if (badgeHighlighted) cs.primary else cs.onSurfaceVariant,
                    modifier = Modifier.size(16.dp)
                )
            }
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium,
                color = cs.onSurface,
                modifier = Modifier.weight(1f),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            if (badge.isNotBlank()) {
                MicroChip(
                    label = badge,
                    emphasized = badgeHighlighted
                )
            }
            Icon(
                imageVector = StudioIcons.ChevronDown,
                contentDescription = if (expanded) "Collapse" else "Expand",
                tint = cs.onSurfaceVariant,
                modifier = Modifier
                    .size(16.dp)
                    .rotate(rotation)
            )
        }
        AnimatedVisibility(
            visible = expanded,
            enter = expandVertically(ExpressiveMotion.defaultSpatial()) + fadeIn(ExpressiveMotion.defaultEffects()),
            exit = shrinkVertically(ExpressiveMotion.defaultSpatial()) + fadeOut(ExpressiveMotion.fastEffects())
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 14.dp, end = 14.dp, bottom = 14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                HorizontalDivider(color = cardHairlineColor(), thickness = 1.dp)
                content()
            }
        }
    }
}

@Composable
fun StickyActionBar(
    summaryTitle: String,
    summarySubtitle: String,
    buttonLabel: String,
    buttonIcon: ImageVector,
    enabled: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    isError: Boolean = false,
    splitMenuItems: List<SplitMenuOption> = emptyList(),
    bottomClearance: Dp = 0.dp
) {
    val cs = MaterialTheme.colorScheme
    val haptic = LocalHapticFeedback.current
    Box(
        modifier = modifier
            .fillMaxWidth()
            .background(
                Brush.verticalGradient(
                    colors = listOf(Color.Transparent, cs.surface.copy(alpha = 0.96f))
                )
            )
            .padding(start = 12.dp, end = 12.dp, top = 6.dp, bottom = bottomClearance + 6.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(elevation = 6.dp, shape = RoundedCornerShape(24.dp))
                .clip(RoundedCornerShape(24.dp))
                .background(cs.surfaceContainerHigh)
                .border(1.dp, cardHairlineColor(), RoundedCornerShape(24.dp))
                .padding(start = 14.dp, end = 8.dp, top = 8.dp, bottom = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = summaryTitle,
                    style = MaterialTheme.typography.titleMedium,
                    color = if (isError) cs.error else cs.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = summarySubtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = if (isError) cs.error.copy(alpha = 0.85f) else cs.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            if (splitMenuItems.isNotEmpty()) {
                ExpressiveSplitButton(
                    label = buttonLabel,
                    icon = buttonIcon,
                    enabled = enabled,
                    isError = isError,
                    menuItems = splitMenuItems,
                    onPrimaryClick = onClick
                )
            } else {
                Row(
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(
                            when {
                                !enabled -> cs.surfaceContainer
                                isError -> cs.errorContainer
                                else -> cs.primary
                            }
                        )
                        .clickable(enabled = enabled) {
                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                            onClick()
                        }
                        .padding(horizontal = 16.dp, vertical = 11.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = buttonIcon,
                        contentDescription = null,
                        tint = when {
                            !enabled -> cs.onSurfaceVariant.copy(alpha = 0.5f)
                            isError -> cs.onErrorContainer
                            else -> cs.onPrimary
                        },
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = buttonLabel,
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = when {
                            !enabled -> cs.onSurfaceVariant.copy(alpha = 0.5f)
                            isError -> cs.onErrorContainer
                            else -> cs.onPrimary
                        },
                        maxLines = 1
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun StudioTextField(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    placeholder: String = "",
    monospace: Boolean = false,
    numeric: Boolean = false
) {
    val cs = MaterialTheme.colorScheme
    val bringIntoViewRequester = remember { BringIntoViewRequester() }
    val scope = rememberCoroutineScope()
    var isFocused by remember { mutableStateOf(false) }

    Column(
        modifier = modifier.bringIntoViewRequester(bringIntoViewRequester),
        verticalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        if (label != null) {
            Text(
                text = label,
                style = MaterialTheme.typography.bodySmall,
                color = if (isFocused) cs.primary else cs.onSurfaceVariant,
                fontWeight = FontWeight.Medium
            )
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(11.dp))
                .background(cs.surfaceContainerLow)
                .border(
                    width = if (isFocused) 1.5.dp else 1.dp,
                    color = if (isFocused) cs.primary else cardHairlineColor(),
                    shape = RoundedCornerShape(11.dp)
                )
                .padding(horizontal = 12.dp, vertical = 9.dp)
        ) {
            if (value.isEmpty() && placeholder.isNotEmpty()) {
                Text(
                    text = placeholder,
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontFamily = if (monospace) StudioMonoFont else StudioBodyFont
                    ),
                    color = cs.onSurfaceVariant.copy(alpha = 0.6f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            BasicTextField(
                value = value,
                onValueChange = onValueChange,
                singleLine = true,
                textStyle = TextStyle(
                    color = cs.onSurface,
                    fontSize = 13.sp,
                    fontFamily = if (monospace) StudioMonoFont else StudioBodyFont,
                    fontWeight = FontWeight.Medium,
                    fontFeatureSettings = "tnum"
                ),
                cursorBrush = SolidColor(cs.primary),
                keyboardOptions = if (numeric) KeyboardOptions(keyboardType = KeyboardType.Number) else KeyboardOptions.Default,
                modifier = Modifier
                    .fillMaxWidth()
                    .onFocusChanged { focusState ->
                        isFocused = focusState.isFocused
                        if (focusState.isFocused) {
                            scope.launch {
                                delay(180)
                                bringIntoViewRequester.bringIntoView()
                            }
                        }
                    }
            )
        }
    }
}

@Composable
fun ExpressiveCheckBox(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier
) {
    val cs = MaterialTheme.colorScheme
    val fireHaptic = rememberExpressiveHaptic()
    val fillBg by animateColorAsState(
        targetValue = if (checked) cs.primary else cs.surface.copy(alpha = 0f),
        animationSpec = ExpressiveMotion.fastEffects(),
        label = "CheckBoxBg"
    )
    val borderColor by animateColorAsState(
        targetValue = if (checked) cs.primary else cs.outlineVariant,
        animationSpec = ExpressiveMotion.fastEffects(),
        label = "CheckBoxBorder"
    )
    val cornerRadius by animateDpAsState(
        targetValue = if (checked) 11.dp else 6.dp,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "CheckBoxMorph"
    )
    val scale by animateFloatAsState(
        targetValue = if (checked) 1.04f else 0.96f,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "CheckBoxScale"
    )
    val morphShape = RoundedCornerShape(cornerRadius)
    Box(
        modifier = modifier
            .size(22.dp)
            .scale(scale)
            .clip(morphShape)
            .background(fillBg)
            .border(
                width = 1.5.dp,
                color = borderColor,
                shape = morphShape
            )
            .clickable {
                fireHaptic()
                onCheckedChange(!checked)
            },
        contentAlignment = Alignment.Center
    ) {
        if (checked) {
            Icon(
                imageVector = StudioIcons.Check,
                contentDescription = null,
                tint = cs.onPrimary,
                modifier = Modifier.size(13.dp)
            )
        }
    }
}

@Composable
fun TonalTogglePill(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    useSecondary: Boolean = false
) {
    val cs = MaterialTheme.colorScheme
    val fireHaptic = rememberExpressiveHaptic()
    val bg by animateColorAsState(
        targetValue = when {
            selected && useSecondary -> cs.secondaryContainer
            selected -> cs.primaryContainer
            else -> cs.surfaceContainerHigh
        },
        animationSpec = ExpressiveMotion.fastEffects(),
        label = "PillBg"
    )
    val fg by animateColorAsState(
        targetValue = when {
            selected && useSecondary -> cs.onSecondaryContainer
            selected -> cs.onPrimaryContainer
            else -> cs.onSurfaceVariant
        },
        animationSpec = ExpressiveMotion.fastEffects(),
        label = "PillFg"
    )
    val cornerRadius by animateDpAsState(
        targetValue = if (selected) 20.dp else 10.dp,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "PillMorph"
    )
    val morphShape = RoundedCornerShape(cornerRadius)
    Box(
        modifier = modifier
            .clip(morphShape)
            .background(bg)
            .border(
                width = 1.dp,
                color = if (selected) Color.Transparent else cardHairlineColor(),
                shape = morphShape
            )
            .clickable {
                fireHaptic()
                onClick()
            }
            .padding(horizontal = 12.dp, vertical = 6.5.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelMedium.copy(
                fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold
            ),
            color = fg,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
fun TrackSizeButton(
    sizeBytes: Long?,
    containerSizeBytes: Long,
    isEstimated: Boolean,
    isCalculating: Boolean,
    onMeasureSize: () -> Unit,
    modifier: Modifier = Modifier,
    emphasized: Boolean = false
) {
    val cs = MaterialTheme.colorScheme
    var showShare by remember(sizeBytes) { mutableStateOf(false) }

    val hasSize = sizeBytes != null && sizeBytes > 0L
    val bg = when {
        isCalculating -> cs.primaryContainer
        hasSize && emphasized -> cs.surface.copy(alpha = 0.22f)
        hasSize -> cs.surfaceContainerHigh
        emphasized -> cs.surface.copy(alpha = 0.22f)
        else -> cs.secondaryContainer
    }
    val fg = when {
        isCalculating -> cs.onPrimaryContainer
        emphasized -> cs.onPrimaryContainer
        hasSize -> cs.primary
        else -> cs.onSecondaryContainer
    }

    val label = when {
        isCalculating -> "Sizing..."
        hasSize -> {
            val prefix = if (isEstimated) "~" else ""
            val formatted = "$prefix${formatBytes(sizeBytes!!)}"
            if (showShare && containerSizeBytes > 0L) {
                val pct = ((sizeBytes * 100.0) / containerSizeBytes).coerceIn(0.0, 100.0)
                val pctStr = if (pct < 1.0 && pct > 0.0) "<1%" else String.format(Locale.US, "%.0f%%", pct)
                "$formatted · $pctStr"
            } else {
                formatted
            }
        }
        else -> "Size"
    }

    Row(
        modifier = modifier
            .clip(RoundedCornerShape(8.dp))
            .background(bg)
            .clickable(enabled = !isCalculating) {
                if (!hasSize || isEstimated) {
                    onMeasureSize()
                } else {
                    showShare = !showShare
                }
            }
            .padding(horizontal = 7.dp, vertical = 3.5.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        if (isCalculating) {
            ExpressiveMorphingLoader(
                size = 15.dp,
                containerColor = cs.primary.copy(alpha = 0.16f),
                contentColor = fg
            )
        }
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall.copy(
                fontFamily = StudioMonoFont,
                fontWeight = FontWeight.SemiBold,
                fontFeatureSettings = "tnum"
            ),
            color = fg,
            maxLines = 1
        )
    }
}

@Composable
fun OverwriteOriginalRow(
    checked: Boolean,
    enabled: Boolean,
    subtitle: String,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier
) {
    val cs = MaterialTheme.colorScheme
    val haptic = LocalHapticFeedback.current
    val active = checked && enabled
    val bg by animateColorAsState(
        targetValue = if (active) cs.primaryContainer.copy(alpha = 0.48f) else cs.surfaceContainerLow,
        animationSpec = tween(durationMillis = 150),
        label = "OverwriteRowBg"
    )
    val titleColor = if (enabled) cs.onSurface else cs.onSurfaceVariant
    val subColor = if (active) cs.onPrimaryContainer else cs.onSurfaceVariant

    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(bg)
            .border(
                width = 1.dp,
                color = if (active) cs.primary.copy(alpha = 0.35f) else cardHairlineColor(),
                shape = RoundedCornerShape(14.dp)
            )
            .clickable(enabled = enabled) {
                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                onCheckedChange(!checked)
            }
            .padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = "Overwrite Original MKV",
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.SemiBold,
                color = titleColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = subColor,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }
        Switch(
            checked = active,
            onCheckedChange = if (enabled) { v ->
                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                onCheckedChange(v)
            } else null,
            enabled = enabled,
            colors = SwitchDefaults.colors(
                checkedThumbColor = cs.onPrimary,
                checkedTrackColor = cs.primary,
                uncheckedThumbColor = cs.outline,
                uncheckedTrackColor = cs.surfaceContainerHighest
            )
        )
    }
}
