import { AndroidPackageConfig, EXPRESSIVE_PALETTES, GeneratedFile } from '../types/mkv';

function hexToKotlinColor(hex: string): string {
  return `Color(0xFF${hex.replace('#', '').toUpperCase()})`;
}

export function generateAndroidComposeUi(config: AndroidPackageConfig): GeneratedFile[] {
  const pkg = config.applicationId;
  const pkgPath = pkg.replace(/\./g, '/');
  const base = `app/src/main/java/${pkgPath}`;
  const cobalt = EXPRESSIVE_PALETTES.cobalt;
  const emerald = EXPRESSIVE_PALETTES.emerald;
  const amethyst = EXPRESSIVE_PALETTES.amethyst;

  const appClassKt = `package ${pkg}

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build

class MkvStudioApp : Application() {

    companion object {
        const val JOBS_CHANNEL_ID = "mkv_studio_jobs"
    }

    override fun onCreate() {
        super.onCreate()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // IMPORTANCE_DEFAULT (silenced) qualifies ongoing jobs for Android 16/17 Live Updates status-bar chips
            val channel = NotificationChannel(
                JOBS_CHANNEL_ID,
                getString(R.string.channel_jobs_name),
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = getString(R.string.channel_jobs_desc)
                setSound(null, null)
                enableVibration(false)
            }
            getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)
        }
    }
}
`;

  const themeKt = `package ${pkg}.ui.theme

import android.app.Activity
import android.app.UiModeManager
import android.content.Context
import android.content.ContextWrapper
import android.os.Build
import androidx.compose.animation.core.FiniteAnimationSpec
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import ${pkg}.R
import ${pkg}.data.model.AppAccentPalette
import ${pkg}.data.model.AppContrastLevel
import ${pkg}.data.model.AppThemeMode

val StudioDisplayFont = FontFamily(
    Font(R.font.plus_jakarta_sans_semibold, FontWeight.SemiBold),
    Font(R.font.plus_jakarta_sans_bold, FontWeight.Bold),
    Font(R.font.plus_jakarta_sans_extrabold, FontWeight.ExtraBold)
)

val StudioBodyFont = FontFamily(
    Font(R.font.dm_sans_regular, FontWeight.Normal),
    Font(R.font.dm_sans_medium, FontWeight.Medium),
    Font(R.font.dm_sans_semibold, FontWeight.SemiBold),
    Font(R.font.dm_sans_bold, FontWeight.Bold)
)

val StudioMonoFont = FontFamily(
    Font(R.font.jetbrains_mono_regular, FontWeight.Normal),
    Font(R.font.jetbrains_mono_regular, FontWeight.Medium),
    Font(R.font.jetbrains_mono_semibold, FontWeight.SemiBold),
    Font(R.font.jetbrains_mono_semibold, FontWeight.Bold)
)

/**
 * Material 3 Expressive motion physics aligned with Compose Material 3 1.5 MotionScheme.expressive().
 */
object ExpressiveMotion {
    fun <T> fastSpatial(): FiniteAnimationSpec<T> = spring(
        dampingRatio = 0.65f,
        stiffness = 780f
    )

    fun <T> defaultSpatial(): FiniteAnimationSpec<T> = spring(
        dampingRatio = 0.74f,
        stiffness = 400f
    )

    fun <T> slowSpatial(): FiniteAnimationSpec<T> = spring(
        dampingRatio = 0.80f,
        stiffness = 220f
    )

    fun <T> defaultEffects(): FiniteAnimationSpec<T> = spring(
        dampingRatio = Spring.DampingRatioNoBouncy,
        stiffness = 950f
    )

    fun <T> fastEffects(): FiniteAnimationSpec<T> = spring(
        dampingRatio = Spring.DampingRatioNoBouncy,
        stiffness = 1450f
    )

    /** Critically-damped height spec for expand/collapse drawers — zero lower-border bounce or jitter. */
    fun expandCollapse(): FiniteAnimationSpec<IntSize> = spring(
        dampingRatio = Spring.DampingRatioNoBouncy,
        stiffness = 520f
    )
}

@Immutable
data class StreamTypePalette(
    val videoFg: Color,
    val videoBg: Color,
    val audioFg: Color,
    val audioBg: Color,
    val subtitleFg: Color,
    val subtitleBg: Color,
    val attachmentFg: Color,
    val attachmentBg: Color,
    val successFg: Color,
    val successBg: Color,
    val warningFg: Color,
    val warningBg: Color,
    val isDark: Boolean
)

private val DarkStreamPalette = StreamTypePalette(
    videoFg = Color(0xFF7CB8FF),
    videoBg = Color(0xFF132642),
    audioFg = Color(0xFF4ADE80),
    audioBg = Color(0xFF0E2B1E),
    subtitleFg = Color(0xFFFBBF24),
    subtitleBg = Color(0xFF312208),
    attachmentFg = Color(0xFFC084FC),
    attachmentBg = Color(0xFF28183C),
    successFg = Color(0xFF4ADE80),
    successBg = Color(0xFF0E2B1E),
    warningFg = Color(0xFFFBBF24),
    warningBg = Color(0xFF312208),
    isDark = true
)

private val LightStreamPalette = StreamTypePalette(
    videoFg = Color(0xFF1D4ED8),
    videoBg = Color(0xFFDBEAFE),
    audioFg = Color(0xFF047857),
    audioBg = Color(0xFFD1FAE5),
    subtitleFg = Color(0xFFB45309),
    subtitleBg = Color(0xFFFEF3C7),
    attachmentFg = Color(0xFF7E22CE),
    attachmentBg = Color(0xFFF3E8FF),
    successFg = Color(0xFF047857),
    successBg = Color(0xFFD1FAE5),
    warningFg = Color(0xFFB45309),
    warningBg = Color(0xFFFEF3C7),
    isDark = false
)

val LocalStreamPalette = staticCompositionLocalOf { DarkStreamPalette }

private val CobaltDarkColors = darkColorScheme(
    primary = ${hexToKotlinColor(cobalt.dark.primary)},
    onPrimary = ${hexToKotlinColor(cobalt.dark.onPrimary)},
    primaryContainer = ${hexToKotlinColor(cobalt.dark.primaryContainer)},
    onPrimaryContainer = ${hexToKotlinColor(cobalt.dark.onPrimaryContainer)},
    secondaryContainer = ${hexToKotlinColor(cobalt.dark.secondaryContainer)},
    onSecondaryContainer = ${hexToKotlinColor(cobalt.dark.onSecondaryContainer)},
    tertiary = ${hexToKotlinColor(cobalt.dark.tertiary)},
    background = Color(0xFF0D1117),
    surface = Color(0xFF0D1117),
    surfaceContainerLowest = Color(0xFF080B10),
    surfaceContainerLow = Color(0xFF131923),
    surfaceContainer = Color(0xFF19212E),
    surfaceContainerHigh = Color(0xFF212B3B),
    surfaceContainerHighest = Color(0xFF2B374B),
    onSurface = ${hexToKotlinColor(cobalt.dark.onSurface)},
    onSurfaceVariant = ${hexToKotlinColor(cobalt.dark.onSurfaceVariant)},
    outline = Color(0xFF536480),
    outlineVariant = Color(0xFF334157),
    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005),
    errorContainer = Color(0xFF93000A),
    onErrorContainer = Color(0xFFFFDAD6)
)

private val CobaltLightColors = lightColorScheme(
    primary = ${hexToKotlinColor(cobalt.light.primary)},
    onPrimary = ${hexToKotlinColor(cobalt.light.onPrimary)},
    primaryContainer = ${hexToKotlinColor(cobalt.light.primaryContainer)},
    onPrimaryContainer = ${hexToKotlinColor(cobalt.light.onPrimaryContainer)},
    secondaryContainer = ${hexToKotlinColor(cobalt.light.secondaryContainer)},
    onSecondaryContainer = ${hexToKotlinColor(cobalt.light.onSecondaryContainer)},
    tertiary = ${hexToKotlinColor(cobalt.light.tertiary)},
    background = ${hexToKotlinColor(cobalt.light.surface)},
    surface = ${hexToKotlinColor(cobalt.light.surface)},
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = ${hexToKotlinColor(cobalt.light.surfaceContainerLow)},
    surfaceContainer = ${hexToKotlinColor(cobalt.light.surfaceContainer)},
    surfaceContainerHigh = ${hexToKotlinColor(cobalt.light.surfaceContainerHigh)},
    surfaceContainerHighest = Color(0xFFDDDCED),
    onSurface = ${hexToKotlinColor(cobalt.light.onSurface)},
    onSurfaceVariant = ${hexToKotlinColor(cobalt.light.onSurfaceVariant)},
    outline = Color(0xFF747688),
    outlineVariant = ${hexToKotlinColor(cobalt.light.outlineVariant)},
    error = Color(0xFFBA1A1A),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFFDAD6),
    onErrorContainer = Color(0xFF410002)
)

private val EmeraldDarkColors = CobaltDarkColors.copy(
    primary = ${hexToKotlinColor(emerald.dark.primary)},
    onPrimary = ${hexToKotlinColor(emerald.dark.onPrimary)},
    primaryContainer = ${hexToKotlinColor(emerald.dark.primaryContainer)},
    onPrimaryContainer = ${hexToKotlinColor(emerald.dark.onPrimaryContainer)},
    secondaryContainer = ${hexToKotlinColor(emerald.dark.secondaryContainer)},
    onSecondaryContainer = ${hexToKotlinColor(emerald.dark.onSecondaryContainer)},
    tertiary = ${hexToKotlinColor(emerald.dark.tertiary)}
)

private val EmeraldLightColors = CobaltLightColors.copy(
    primary = ${hexToKotlinColor(emerald.light.primary)},
    onPrimary = ${hexToKotlinColor(emerald.light.onPrimary)},
    primaryContainer = ${hexToKotlinColor(emerald.light.primaryContainer)},
    onPrimaryContainer = ${hexToKotlinColor(emerald.light.onPrimaryContainer)},
    secondaryContainer = ${hexToKotlinColor(emerald.light.secondaryContainer)},
    onSecondaryContainer = ${hexToKotlinColor(emerald.light.onSecondaryContainer)},
    tertiary = ${hexToKotlinColor(emerald.light.tertiary)}
)

private val CrimsonDarkColors = CobaltDarkColors.copy(
    primary = Color(0xFFFFB2BE),
    onPrimary = Color(0xFF660022),
    primaryContainer = Color(0xFF900D3B),
    onPrimaryContainer = Color(0xFFFFD9DF),
    secondaryContainer = Color(0xFF5A3B43),
    onSecondaryContainer = Color(0xFFFFD9DF),
    tertiary = Color(0xFFF3BF8B)
)

private val CrimsonLightColors = CobaltLightColors.copy(
    primary = Color(0xFFB81D4D),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFFFD9DF),
    onPrimaryContainer = Color(0xFF3F0014),
    secondaryContainer = Color(0xFFF8DCE1),
    onSecondaryContainer = Color(0xFF33171D),
    tertiary = Color(0xFF835418)
)

private val AmethystDarkColors = CobaltDarkColors.copy(
    primary = ${hexToKotlinColor(amethyst.dark.primary)},
    onPrimary = ${hexToKotlinColor(amethyst.dark.onPrimary)},
    primaryContainer = ${hexToKotlinColor(amethyst.dark.primaryContainer)},
    onPrimaryContainer = ${hexToKotlinColor(amethyst.dark.onPrimaryContainer)},
    secondaryContainer = ${hexToKotlinColor(amethyst.dark.secondaryContainer)},
    onSecondaryContainer = ${hexToKotlinColor(amethyst.dark.onSecondaryContainer)},
    tertiary = ${hexToKotlinColor(amethyst.dark.tertiary)}
)

private val AmethystLightColors = CobaltLightColors.copy(
    primary = ${hexToKotlinColor(amethyst.light.primary)},
    onPrimary = ${hexToKotlinColor(amethyst.light.onPrimary)},
    primaryContainer = ${hexToKotlinColor(amethyst.light.primaryContainer)},
    onPrimaryContainer = ${hexToKotlinColor(amethyst.light.onPrimaryContainer)},
    secondaryContainer = ${hexToKotlinColor(amethyst.light.secondaryContainer)},
    onSecondaryContainer = ${hexToKotlinColor(amethyst.light.onSecondaryContainer)},
    tertiary = ${hexToKotlinColor(amethyst.light.tertiary)}
)

private fun ColorScheme.asOled(): ColorScheme = copy(
    background = Color(0xFF000000),
    surface = Color(0xFF000000),
    surfaceContainerLowest = Color(0xFF000000),
    surfaceContainerLow = Color(0xFF0A0D13),
    surfaceContainer = Color(0xFF111620),
    surfaceContainerHigh = Color(0xFF19202E),
    surfaceContainerHighest = Color(0xFF222B3C),
    outlineVariant = Color(0xFF293448)
)

/**
 * Android 14–17 System Dynamic Contrast & Tonal Elevation Depth adjustment.
 */
private fun ColorScheme.withContrast(level: AppContrastLevel, useDark: Boolean, systemContrast: Float): ColorScheme {
    val effective = when (level) {
        AppContrastLevel.SYSTEM -> when {
            systemContrast >= 0.66f -> AppContrastLevel.HIGH
            systemContrast >= 0.33f -> AppContrastLevel.MEDIUM
            else -> AppContrastLevel.STANDARD
        }
        else -> level
    }
    if (effective == AppContrastLevel.STANDARD) return this
    val boost = if (effective == AppContrastLevel.HIGH) 0.52f else 0.26f
    val fgAnchor = if (useDark) Color.White else Color.Black
    return copy(
        primary = lerp(primary, fgAnchor, boost * 0.35f),
        onSurface = lerp(onSurface, fgAnchor, boost * 0.65f),
        onSurfaceVariant = lerp(onSurfaceVariant, onSurface, boost * 0.72f),
        outlineVariant = lerp(outlineVariant, fgAnchor, boost * 0.45f)
    )
}

val ExpressiveShapes = Shapes(
    extraSmall = RoundedCornerShape(10.dp),
    small = RoundedCornerShape(14.dp),
    medium = RoundedCornerShape(20.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

/**
 * Material 3 Expressive Variable Typography Scale with emphasized display weights
 * and tabular numerals (tnum) across all technical codec, bitrate, and timecode values.
 */
val ExpressiveTypography = Typography(
    displayMedium = TextStyle(
        fontFamily = StudioDisplayFont,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 28.sp,
        lineHeight = 34.sp,
        letterSpacing = (-0.65).sp,
        fontFeatureSettings = "tnum"
    ),
    displaySmall = TextStyle(
        fontFamily = StudioDisplayFont,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 24.sp,
        lineHeight = 30.sp,
        letterSpacing = (-0.55).sp,
        fontFeatureSettings = "tnum"
    ),
    headlineLarge = TextStyle(
        fontFamily = StudioDisplayFont,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 23.sp,
        lineHeight = 29.sp,
        letterSpacing = (-0.45).sp,
        fontFeatureSettings = "tnum"
    ),
    headlineMedium = TextStyle(
        fontFamily = StudioDisplayFont,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 20.sp,
        lineHeight = 26.sp,
        letterSpacing = (-0.4).sp,
        fontFeatureSettings = "tnum"
    ),
    headlineSmall = TextStyle(
        fontFamily = StudioDisplayFont,
        fontWeight = FontWeight.Bold,
        fontSize = 18.sp,
        lineHeight = 24.sp,
        letterSpacing = (-0.3).sp,
        fontFeatureSettings = "tnum"
    ),
    titleLarge = TextStyle(
        fontFamily = StudioDisplayFont,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 17.5.sp,
        lineHeight = 22.5.sp,
        letterSpacing = (-0.28).sp,
        fontFeatureSettings = "tnum"
    ),
    titleMedium = TextStyle(
        fontFamily = StudioBodyFont,
        fontWeight = FontWeight.Bold,
        fontSize = 14.5.sp,
        lineHeight = 19.5.sp,
        letterSpacing = (-0.14).sp,
        fontFeatureSettings = "tnum"
    ),
    titleSmall = TextStyle(
        fontFamily = StudioBodyFont,
        fontWeight = FontWeight.Bold,
        fontSize = 13.sp,
        lineHeight = 17.5.sp,
        letterSpacing = (-0.08).sp,
        fontFeatureSettings = "tnum"
    ),
    bodyLarge = TextStyle(
        fontFamily = StudioBodyFont,
        fontWeight = FontWeight.Medium,
        fontSize = 14.5.sp,
        lineHeight = 20.sp,
        fontFeatureSettings = "tnum"
    ),
    bodyMedium = TextStyle(
        fontFamily = StudioBodyFont,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 18.sp,
        fontFeatureSettings = "tnum"
    ),
    bodySmall = TextStyle(
        fontFamily = StudioBodyFont,
        fontWeight = FontWeight.Normal,
        fontSize = 11.5.sp,
        lineHeight = 16.sp,
        fontFeatureSettings = "tnum"
    ),
    labelLarge = TextStyle(
        fontFamily = StudioBodyFont,
        fontWeight = FontWeight.Bold,
        fontSize = 12.5.sp,
        lineHeight = 16.sp,
        fontFeatureSettings = "tnum"
    ),
    labelMedium = TextStyle(
        fontFamily = StudioBodyFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp,
        lineHeight = 14.5.sp,
        fontFeatureSettings = "tnum"
    ),
    labelSmall = TextStyle(
        fontFamily = StudioBodyFont,
        fontWeight = FontWeight.Medium,
        fontSize = 10.sp,
        lineHeight = 13.sp,
        fontFeatureSettings = "tnum"
    )
)

val LocalHapticsEnabled = staticCompositionLocalOf { true }
val LocalContrastLevel = staticCompositionLocalOf { AppContrastLevel.SYSTEM }

private tailrec fun Context.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun MkvStudioTheme(
    themeMode: AppThemeMode = AppThemeMode.SYSTEM,
    accentPalette: AppAccentPalette = AppAccentPalette.COBALT,
    contrastLevel: AppContrastLevel = AppContrastLevel.SYSTEM,
    hapticsEnabled: Boolean = true,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val view = LocalView.current
    val systemDark = isSystemInDarkTheme()
    val useDark = when (themeMode) {
        AppThemeMode.SYSTEM -> systemDark
        AppThemeMode.DARK, AppThemeMode.OLED -> true
        AppThemeMode.LIGHT -> false
    }
    val useOled = themeMode == AppThemeMode.OLED

    val systemContrast = remember(context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            runCatching {
                val uiMode = context.getSystemService(Context.UI_MODE_SERVICE) as? UiModeManager
                uiMode?.contrast ?: 0f
            }.getOrDefault(0f)
        } else 0f
    }

    val colorScheme = remember(themeMode, accentPalette, contrastLevel, useDark, useOled, systemContrast) {
        val baseScheme = when {
            accentPalette == AppAccentPalette.DYNAMIC && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
                if (useDark) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
            }
            accentPalette == AppAccentPalette.EMERALD -> if (useDark) EmeraldDarkColors else EmeraldLightColors
            accentPalette == AppAccentPalette.CRIMSON -> if (useDark) CrimsonDarkColors else CrimsonLightColors
            accentPalette == AppAccentPalette.AMETHYST -> if (useDark) AmethystDarkColors else AmethystLightColors
            else -> if (useDark) CobaltDarkColors else CobaltLightColors
        }
        val oledScheme = if (useOled) baseScheme.asOled() else baseScheme
        oledScheme.withContrast(contrastLevel, useDark, systemContrast)
    }
    val streamPalette = if (useDark) DarkStreamPalette else LightStreamPalette

    // Keep system status bar & navigation bar icons dark in Light Mode and light in Dark/OLED Mode
    if (!view.isInEditMode) {
        SideEffect {
            val window = view.context.findActivity()?.window
            if (window != null) {
                val controller = WindowCompat.getInsetsController(window, view)
                controller.isAppearanceLightStatusBars = !useDark
                controller.isAppearanceLightNavigationBars = !useDark
            }
        }
    }

    CompositionLocalProvider(
        LocalStreamPalette provides streamPalette,
        LocalHapticsEnabled provides hapticsEnabled,
        LocalContrastLevel provides contrastLevel
    ) {
        MaterialExpressiveTheme(
            colorScheme = colorScheme,
            motionScheme = MotionScheme.expressive(),
            typography = ExpressiveTypography,
            shapes = ExpressiveShapes,
            content = content
        )
    }
}
`;

  const studioIconsKt = `package ${pkg}.ui.components

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.dp

/**
 * Exact 1:1 Lucide 24dp stroke icon library (2px round-cap vectors) matching the Web Preview.
 */
object StudioIcons {

    private fun lucideIcon(name: String, vararg paths: String): ImageVector =
        ImageVector.Builder(
            name = name,
            defaultWidth = 24.dp,
            defaultHeight = 24.dp,
            viewportWidth = 24f,
            viewportHeight = 24f
        ).apply {
            paths.forEach { d ->
                addPath(
                    pathData = PathParser().parsePathString(d).toNodes(),
                    fill = null,
                    stroke = SolidColor(Color.White),
                    strokeLineWidth = 2f,
                    strokeLineCap = StrokeCap.Round,
                    strokeLineJoin = StrokeJoin.Round
                )
            }
        }.build()

    val FolderOpen: ImageVector by lazy {
        lucideIcon(
            "FolderOpen",
            "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69 0.9l0.81 1.2a2 2 0 0 0 1.67 0.9H18a2 2 0 0 1 2 2v2"
        )
    }

    val Layers: ImageVector by lazy {
        lucideIcon(
            "Layers",
            "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
            "M2 12a1 1 0 0 0 0.58 0.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
            "M2 17a1 1 0 0 0 0.58 0.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"
        )
    }

    val Download: ImageVector by lazy {
        lucideIcon(
            "Download",
            "M12 15V3",
            "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
            "m7 10 5 5 5-5"
        )
    }

    val Sliders: ImageVector by lazy {
        lucideIcon(
            "Sliders",
            "M10 8h4",
            "M12 21v-9",
            "M12 8V3",
            "M17 16h4",
            "M19 12V3",
            "M19 21v-5",
            "M3 14h4",
            "M5 10V3",
            "M5 21v-7"
        )
    }

    val Bookmark: ImageVector by lazy {
        lucideIcon(
            "Bookmark",
            "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"
        )
    }

    val Database: ImageVector by lazy {
        lucideIcon(
            "Database",
            "M3 5a9 3 0 1 0 18 0a9 3 0 1 0 -18 0",
            "M3 5V19A9 3 0 0 0 21 19V5",
            "M3 12A9 3 0 0 0 21 12"
        )
    }

    val Clock: ImageVector by lazy {
        lucideIcon(
            "Clock",
            "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0",
            "M12 6v6l4 2"
        )
    }

    val Video: ImageVector by lazy {
        lucideIcon(
            "Video",
            "M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4",
            "M14 2v4a2 2 0 0 0 2 2h4",
            "M3 12h6a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z",
            "m10 13.843 3.033-1.755a0.645 0.645 0 0 1 0.967 0.56v4.704a0.645 0.645 0 0 1-0.967 0.56L10 16.157"
        )
    }

    val Audio: ImageVector by lazy {
        lucideIcon(
            "Audio",
            "M17.5 22h0.5a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3",
            "M14 2v4a2 2 0 0 0 2 2h4",
            "M2 19a2 2 0 1 1 4 0v1a2 2 0 1 1-4 0v-4a6 6 0 0 1 12 0v4a2 2 0 1 1-4 0v-1a2 2 0 1 1 4 0"
        )
    }

    val Subtitles: ImageVector by lazy {
        lucideIcon(
            "Subtitles",
            "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
            "M7 15h4",
            "M15 15h2",
            "M7 11h2",
            "M13 11h4"
        )
    }

    val Paperclip: ImageVector by lazy {
        lucideIcon(
            "Paperclip",
            "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"
        )
    }

    val Zap: ImageVector by lazy {
        lucideIcon(
            "Zap",
            "M4 14a1 1 0 0 1-0.78-1.63l9.9-10.2a0.5 0.5 0 0 1 0.86 0.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 0.78 1.63l-9.9 10.2a0.5 0.5 0 0 1-0.86-0.46l1.92-6.02A1 1 0 0 0 11 14z"
        )
    }

    val Code: ImageVector by lazy {
        lucideIcon("Code", "m16 18 6-6-6-6", "m8 6-6 6 6 6")
    }

    val ChevronRight: ImageVector by lazy {
        lucideIcon("ChevronRight", "m9 18 6-6-6-6")
    }

    val ChevronDown: ImageVector by lazy {
        lucideIcon("ChevronDown", "m6 9 6 6 6-6")
    }

    val Upload: ImageVector by lazy {
        lucideIcon(
            "Upload",
            "M12 3v12",
            "m17 8-5-5-5 5",
            "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
        )
    }

    val Link: ImageVector by lazy {
        lucideIcon(
            "Link",
            "M9 17H7A5 5 0 0 1 7 7h2",
            "M15 7h2a5 5 0 1 1 0 10h-2",
            "M8 12h8"
        )
    }

    val Info: ImageVector by lazy {
        lucideIcon(
            "Info",
            "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0",
            "M12 16v-4",
            "M12 8h0.01"
        )
    }

    val Image: ImageVector by lazy {
        lucideIcon(
            "Image",
            "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
            "M7 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
            "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"
        )
    }

    val Settings: ImageVector by lazy {
        lucideIcon(
            "Settings",
            "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
            "M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"
        )
    }

    val Copy: ImageVector by lazy {
        lucideIcon(
            "Copy",
            "M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z",
            "M4 16c-1.1 0-2-0.9-2-2V4c0-1.1 0.9-2 2-2h10c1.1 0 2 0.9 2 2"
        )
    }

    val History: ImageVector by lazy {
        lucideIcon(
            "History",
            "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
            "M3 3v5h5",
            "M12 7v5l4 2"
        )
    }

    val Terminal: ImageVector by lazy {
        lucideIcon("Terminal", "M12 19h8", "m4 17 6-6-6-6")
    }

    val Scissors: ImageVector by lazy {
        lucideIcon(
            "Scissors",
            "M3 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
            "M8.12 8.12 12 12",
            "M20 4 8.12 15.88",
            "M3 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
            "M14.8 14.8 20 20"
        )
    }

    val Play: ImageVector by lazy {
        lucideIcon(
            "Play",
            "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 0.003 3.458l-12 7A2 2 0 0 1 5 19z"
        )
    }

    val Plus: ImageVector by lazy {
        lucideIcon("Plus", "M5 12h14", "M12 5v14")
    }

    val Close: ImageVector by lazy {
        lucideIcon("Close", "M18 6 6 18", "m6 6 12 12")
    }

    val Check: ImageVector by lazy {
        lucideIcon("Check", "M20 6 9 17l-5-5")
    }

    val Trash: ImageVector by lazy {
        lucideIcon(
            "Trash",
            "M10 11v6",
            "M14 11v6",
            "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
            "M3 6h18",
            "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
        )
    }

    val Search: ImageVector by lazy {
        lucideIcon(
            "Search",
            "m21 21-4.34-4.34",
            "M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0"
        )
    }

    val ArrowUp: ImageVector by lazy {
        lucideIcon("ArrowUp", "m5 12 7-7 7 7", "M12 19V5")
    }

    val ArrowDown: ImageVector by lazy {
        lucideIcon("ArrowDown", "M12 5v14", "m19 12-7 7-7-7")
    }

    val Refresh: ImageVector by lazy {
        lucideIcon(
            "Refresh",
            "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
            "M21 3v5h-5",
            "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
            "M8 16H3v5"
        )
    }

    val Warning: ImageVector by lazy {
        lucideIcon(
            "Warning",
            "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
            "M12 9v4",
            "M12 17h0.01"
        )
    }

    val Type: ImageVector by lazy {
        lucideIcon(
            "Type",
            "M4 7V4h16v3",
            "M9 20h6",
            "M12 4v16"
        )
    }

    val DragHandle: ImageVector by lazy {
        lucideIcon(
            "DragHandle",
            "M9 5h0.01",
            "M9 12h0.01",
            "M9 19h0.01",
            "M15 5h0.01",
            "M15 12h0.01",
            "M15 19h0.01"
        )
    }

    val MoreHoriz: ImageVector by lazy {
        lucideIcon(
            "MoreHoriz",
            "M5 12h0.01",
            "M12 12h0.01",
            "M19 12h0.01"
        )
    }
}
`;

  const studioComponentsKt = `package ${pkg}.ui.components

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Build
import android.view.HapticFeedbackConstants
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandHorizontally
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkHorizontally
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.LocalIndication
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ContainedLoadingIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearWavyProgressIndicator
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.toShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithCache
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
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalHapticsEnabled
import ${pkg}.ui.theme.LocalStreamPalette
import ${pkg}.ui.theme.StudioBodyFont
import ${pkg}.ui.theme.StudioMonoFont
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.util.Locale

val CardShape24 = RoundedCornerShape(24.dp)
val CardShape20 = RoundedCornerShape(20.dp)
val CardShape18 = RoundedCornerShape(18.dp)
val PillShape16 = RoundedCornerShape(16.dp)
val PillShape12 = RoundedCornerShape(12.dp)
val ChipShape10 = RoundedCornerShape(8.dp)
val MicroChipShape = RoundedCornerShape(6.dp)
val CheckBoxShape = RoundedCornerShape(6.dp)

/**
 * Official Jetpack Compose Material 3 Expressive 1.5 MaterialShapes (RoundedPolygon).
 * Material3's toShape() is @Composable and internally remembers its Shape instance.
 */
val ExpressiveCloverShape: Shape
    @OptIn(ExperimentalMaterial3ExpressiveApi::class)
    @Composable
    get() = MaterialShapes.Clover4Leaf.toShape()

val ExpressiveCookieShape: Shape
    @OptIn(ExperimentalMaterial3ExpressiveApi::class)
    @Composable
    get() = MaterialShapes.Cookie6Sided.toShape()

val ExpressiveSoftBurstShape: Shape
    @OptIn(ExperimentalMaterial3ExpressiveApi::class)
    @Composable
    get() = MaterialShapes.SoftBurst.toShape()

val ExpressiveDiamondShape: Shape
    @OptIn(ExperimentalMaterial3ExpressiveApi::class)
    @Composable
    get() = MaterialShapes.Diamond.toShape()

val ExpressiveArchShape: Shape
    @OptIn(ExperimentalMaterial3ExpressiveApi::class)
    @Composable
    get() = MaterialShapes.Arch.toShape()

/**
 * Subtle tonal accent background wash for Hero cards (solid M3E tonal surface, zero blur, cached brush).
 */
@Composable
fun Modifier.heroAccentCard(
    shape: Shape = CardShape24,
    accentColor: Color = MaterialTheme.colorScheme.primary
): Modifier {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current
    val baseColor = cs.surfaceContainer
    val primaryContainer = cs.primaryContainer
    val topAlpha = if (sp.isDark) 0.16f else 0.11f
    val midAlpha = if (sp.isDark) 0.07f else 0.04f
    val borderAlpha = if (sp.isDark) 0.28f else 0.22f
    val topColor = accentColor.copy(alpha = topAlpha).compositeOver(baseColor)
    val midColor = primaryContainer.copy(alpha = midAlpha).compositeOver(baseColor)
    val borderColor = accentColor.copy(alpha = borderAlpha)
    return this
        .clip(shape)
        .drawWithCache {
            val gradient = Brush.linearGradient(
                colors = listOf(topColor, midColor, baseColor),
                start = Offset.Zero,
                end = Offset(size.width * 0.85f, size.height * 0.95f)
            )
            onDrawBehind {
                drawRect(brush = gradient)
            }
        }
        .border(1.dp, borderColor, shape)
}

/**
 * Android 17 Expressive semantic haptic vocabulary synchronized with spring detents.
 */
enum class StudioHaptic {
    TICK,
    SEGMENT_FREQUENT_TICK,
    CONFIRM,
    REJECT,
    TOGGLE_ON,
    TOGGLE_OFF,
    GESTURE_ACTIVATE,
    GESTURE_THRESHOLD_ACTIVATE
}

@Composable
fun rememberStudioHaptic(): (StudioHaptic) -> Unit {
    val view = LocalView.current
    val enabled = LocalHapticsEnabled.current
    return remember(view, enabled) {
        { kind ->
            if (enabled) {
                val constant = when (kind) {
                    StudioHaptic.CONFIRM ->
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) HapticFeedbackConstants.CONFIRM
                        else HapticFeedbackConstants.VIRTUAL_KEY
                    StudioHaptic.REJECT ->
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) HapticFeedbackConstants.REJECT
                        else HapticFeedbackConstants.LONG_PRESS
                    StudioHaptic.TOGGLE_ON ->
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) HapticFeedbackConstants.TOGGLE_ON
                        else HapticFeedbackConstants.CLOCK_TICK
                    StudioHaptic.TOGGLE_OFF ->
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) HapticFeedbackConstants.TOGGLE_OFF
                        else HapticFeedbackConstants.CLOCK_TICK
                    StudioHaptic.GESTURE_ACTIVATE,
                    StudioHaptic.GESTURE_THRESHOLD_ACTIVATE ->
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) HapticFeedbackConstants.GESTURE_THRESHOLD_ACTIVATE
                        else HapticFeedbackConstants.LONG_PRESS
                    StudioHaptic.TICK,
                    StudioHaptic.SEGMENT_FREQUENT_TICK ->
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) HapticFeedbackConstants.SEGMENT_FREQUENT_TICK
                        else HapticFeedbackConstants.CLOCK_TICK
                }
                view.performHapticFeedback(constant)
            }
        }
    }
}

@Composable
fun rememberExpressiveHaptic(): () -> Unit {
    val fire = rememberStudioHaptic()
    return remember(fire) { { fire(StudioHaptic.TICK) } }
}

private val Seg22Single = RoundedCornerShape(22.dp)
private val Seg22Top = RoundedCornerShape(topStart = 22.dp, topEnd = 22.dp, bottomStart = 5.dp, bottomEnd = 5.dp)
private val Seg22Bottom = RoundedCornerShape(topStart = 5.dp, topEnd = 5.dp, bottomStart = 22.dp, bottomEnd = 22.dp)
private val Seg22Mid = RoundedCornerShape(5.dp)

private val Seg20Single = RoundedCornerShape(20.dp)
private val Seg20Top = RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp, bottomStart = 5.dp, bottomEnd = 5.dp)
private val Seg20Bottom = RoundedCornerShape(topStart = 5.dp, topEnd = 5.dp, bottomStart = 20.dp, bottomEnd = 20.dp)

private val Seg16Single = RoundedCornerShape(16.dp)
private val Seg16Top4 = RoundedCornerShape(topStart = 16.dp, topEnd = 16.dp, bottomStart = 4.dp, bottomEnd = 4.dp)
private val Seg16Bottom4 = RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp, bottomStart = 16.dp, bottomEnd = 16.dp)
private val Seg4Mid = RoundedCornerShape(4.dp)

/**
 * Android 16 / Material 3 Expressive segmented card stack geometry (cached shapes for zero-allocation scrolling):
 * outer corners stay generous (22dp) while adjacent inner seams tighten to 5dp.
 */
fun segmentedItemShape(
    index: Int,
    count: Int,
    outer: Dp = 22.dp,
    inner: Dp = 5.dp
): RoundedCornerShape {
    if (outer == 22.dp && inner == 5.dp) {
        return when {
            count <= 1 -> Seg22Single
            index <= 0 -> Seg22Top
            index >= count - 1 -> Seg22Bottom
            else -> Seg22Mid
        }
    }
    if (outer == 20.dp && inner == 5.dp) {
        return when {
            count <= 1 -> Seg20Single
            index <= 0 -> Seg20Top
            index >= count - 1 -> Seg20Bottom
            else -> Seg22Mid
        }
    }
    if (outer == 16.dp && inner == 4.dp) {
        return when {
            count <= 1 -> Seg16Single
            index <= 0 -> Seg16Top4
            index >= count - 1 -> Seg16Bottom4
            else -> Seg4Mid
        }
    }
    return when {
        count <= 1 -> RoundedCornerShape(outer)
        index <= 0 -> RoundedCornerShape(topStart = outer, topEnd = outer, bottomStart = inner, bottomEnd = inner)
        index >= count - 1 -> RoundedCornerShape(topStart = inner, topEnd = inner, bottomStart = outer, bottomEnd = outer)
        else -> RoundedCornerShape(inner)
    }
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
            "\${m}m \${String.format(Locale.US, "%02d", s)}s"
        }
        else -> {
            val h = (sec / 3600).toInt()
            val m = ((sec % 3600) / 60).toInt()
            "\${h}h \${m}m"
        }
    }
}

@Composable
fun cardHairlineColor(): Color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.36f)

/**
 * Minimal architectural M-Stream logo mark matching the adaptive launcher icon (drawWithCache for zero per-frame allocations).
 */
@Composable
fun StudioLogoMark(
    size: Dp = 30.dp,
    modifier: Modifier = Modifier
) {
    val accent = MaterialTheme.colorScheme.primary
    Box(
        modifier = modifier
            .size(size)
            .drawWithCache {
                val w = this.size.width
                val h = this.size.height
                val radius = CornerRadius(w * (8.5f / 32f), w * (8.5f / 32f))
                val bgBrush = Brush.linearGradient(
                    colors = listOf(Color(0xFF151C2B), Color(0xFF090D16)),
                    start = Offset.Zero,
                    end = Offset(w, h)
                )
                val borderStroke = Stroke(width = w * (1f / 32f))
                val mStroke = Stroke(
                    width = w * (3.1f / 32f),
                    cap = StrokeCap.Round,
                    join = StrokeJoin.Round
                )
                val mPath = Path().apply {
                    moveTo(w * (8.5f / 32f), h * (21.5f / 32f))
                    lineTo(w * (8.5f / 32f), h * (9.2f / 32f))
                    lineTo(w * (16f / 32f), h * (16.2f / 32f))
                    lineTo(w * (23.5f / 32f), h * (9.2f / 32f))
                    lineTo(w * (23.5f / 32f), h * (21.5f / 32f))
                }
                val barY = h * (25.2f / 32f)
                val barStart = Offset(w * (10f / 32f), barY)
                val barEnd = Offset(w * (22f / 32f), barY)
                val barWidth = w * (2.4f / 32f)
                onDrawBehind {
                    drawRoundRect(brush = bgBrush, cornerRadius = radius)
                    drawRoundRect(
                        color = Color.White.copy(alpha = 0.14f),
                        cornerRadius = radius,
                        style = borderStroke
                    )
                    drawPath(path = mPath, color = Color(0xFFF8FAFC), style = mStroke)
                    drawLine(
                        color = accent,
                        start = barStart,
                        end = barEnd,
                        strokeWidth = barWidth,
                        cap = StrokeCap.Round
                    )
                }
            }
    )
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

    val softBurstShape = ExpressiveSoftBurstShape
    Box(
        modifier = modifier.size(size),
        contentAlignment = Alignment.Center
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    rotationZ = rotation
                    shape = softBurstShape
                    clip = true
                }
                .background(containerColor)
        )
        content(contentColor)
    }
}

/**
 * Material 3 Expressive tactile spring press-scale + click modifier.
 */
@Composable
fun Modifier.expressivePressClickable(
    enabled: Boolean = true,
    pressedScale: Float = 0.96f,
    hapticFeedback: Boolean = true,
    onClick: () -> Unit
): Modifier {
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && enabled) pressedScale else 1f,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "ExpressivePressScale"
    )
    val fireHaptic = rememberExpressiveHaptic()
    return this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
        }
        .clickable(
            interactionSource = interactionSource,
            indication = LocalIndication.current,
            enabled = enabled
        ) {
            if (hapticFeedback) fireHaptic()
            onClick()
        }
}

/**
 * Android 16 Wallpaper & Style 3-tone palette swatch circle with crisp outer selection ring.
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
        targetValue = if (selected) 1.06f else 1f,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "SwatchScale"
    )
    val ringColor = if (selected) primary else Color.Transparent
    Box(
        modifier = modifier
            .size(size)
            .scale(scale)
            .clip(CircleShape)
            .border(width = if (selected) 2.dp else 0.dp, color = ringColor, shape = CircleShape)
            .padding(if (selected) 3.dp else 1.dp),
        contentAlignment = Alignment.Center
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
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
            .background(bg, MicroChipShape)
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
 * Official Material 3 Expressive 1.5 LinearWavyProgressIndicator wrapper:
 * Smoothly animates progress with oscillating wave track during active native I/O and flattens on completion.
 */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ExpressiveWavyProgressIndicator(
    progress: Float?,
    modifier: Modifier = Modifier,
    color: Color = MaterialTheme.colorScheme.primary,
    trackColor: Color = MaterialTheme.colorScheme.surfaceContainerHigh,
    wavelength: Dp = 20.dp
) {
    if (progress != null) {
        val smoothProg by animateFloatAsState(
            targetValue = progress.coerceIn(0f, 1f),
            animationSpec = ExpressiveMotion.defaultSpatial(),
            label = "WavySmoothProg"
        )
        LinearWavyProgressIndicator(
            progress = { smoothProg },
            modifier = modifier.fillMaxWidth(),
            color = color,
            trackColor = trackColor,
            wavelength = wavelength
        )
    } else {
        LinearWavyProgressIndicator(
            modifier = modifier.fillMaxWidth(),
            color = color,
            trackColor = trackColor,
            wavelength = wavelength
        )
    }
}

/**
 * Official Material 3 Expressive 1.5 ContainedLoadingIndicator:
 * Hardware-accelerated RoundedPolygon shape-morphing loader inside a crisp tonal container.
 */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ExpressiveMorphingLoader(
    size: Dp = 28.dp,
    modifier: Modifier = Modifier,
    containerColor: Color = MaterialTheme.colorScheme.primaryContainer,
    contentColor: Color = MaterialTheme.colorScheme.primary
) {
    ContainedLoadingIndicator(
        modifier = modifier.size(size),
        containerColor = containerColor,
        indicatorColor = contentColor
    )
}

/**
 * Material 3 Expressive 1.5 Connected Morphing Button Group:
 * Tight 6dp inner seams, 22dp outer ends; selected segment springs wider (1.22f) & morphs into a primaryContainer pill,
 * while pressed segments tactilely tighten corners with Android 17 semantic haptics.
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
    val fireHaptic = rememberStudioHaptic()
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(2.5.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        items.forEachIndexed { idx, label ->
            val selected = idx == selectedIndex
            val isFirst = idx == 0
            val isLast = idx == items.lastIndex
            val interactionSource = remember { MutableInteractionSource() }
            val pressed by interactionSource.collectIsPressedAsState()

            val itemWeight by animateFloatAsState(
                targetValue = if (selected) 1.22f else 0.93f,
                animationSpec = ExpressiveMotion.fastSpatial(),
                label = "ConnBtnWeight_$idx"
            )
            val startRadius by animateDpAsState(
                targetValue = when {
                    pressed -> 10.dp
                    selected || isFirst -> 22.dp
                    else -> 6.dp
                },
                animationSpec = ExpressiveMotion.fastSpatial(),
                label = "ConnBtnStartR_$idx"
            )
            val endRadius by animateDpAsState(
                targetValue = when {
                    pressed -> 10.dp
                    selected || isLast -> 22.dp
                    else -> 6.dp
                },
                animationSpec = ExpressiveMotion.fastSpatial(),
                label = "ConnBtnEndR_$idx"
            )
            val pressScale by animateFloatAsState(
                targetValue = if (pressed) 0.96f else 1f,
                animationSpec = ExpressiveMotion.fastSpatial(),
                label = "ConnBtnScale_$idx"
            )
            val bg by animateColorAsState(
                targetValue = if (selected) cs.primaryContainer else cs.surfaceContainerHigh,
                animationSpec = ExpressiveMotion.defaultEffects(),
                label = "ConnBtnBg_$idx"
            )
            val fg by animateColorAsState(
                targetValue = if (selected) cs.onPrimaryContainer else cs.onSurfaceVariant,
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
                    .scale(pressScale)
                    .clip(shape)
                    .background(bg)
                    .clickable(
                        interactionSource = interactionSource,
                        indication = LocalIndication.current
                    ) {
                        fireHaptic(StudioHaptic.SEGMENT_FREQUENT_TICK)
                        onSelect(idx)
                    }
                    .padding(horizontal = 8.dp, vertical = 8.5.dp),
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
                        text = "\${s.label} $pctText",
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
    val fireHaptic = rememberStudioHaptic()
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
                    fireHaptic(StudioHaptic.TICK)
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
            enter = expandVertically(ExpressiveMotion.expandCollapse()) + fadeIn(tween(150)),
            exit = shrinkVertically(ExpressiveMotion.expandCollapse()) + fadeOut(tween(110))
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

/**
 * Returns true once the LazyColumn has reached the end of the page (cannot scroll further forward).
 * Keeps StickyActionBar compact (just the primary pill button) while scrolling and expands to the
 * full summary dock cleanly at the bottom of the page.
 */
@Composable
fun rememberIsAtEndOfList(listState: LazyListState): Boolean {
    var isExpanded by remember(listState) { mutableStateOf(false) }
    val nearBottom by remember(listState) {
        derivedStateOf {
            val info = listState.layoutInfo
            val total = info.totalItemsCount
            if (total == 0) {
                Pair(false, true)
            } else if (!listState.canScrollForward) {
                Pair(true, false)
            } else {
                val last = info.visibleItemsInfo.lastOrNull()
                val distPx = if (last != null && last.index == total - 1) {
                    (last.offset + last.size) - info.viewportEndOffset
                } else {
                    Int.MAX_VALUE
                }
                Pair(distPx <= 24, distPx > 120)
            }
        }
    }
    LaunchedEffect(nearBottom) {
        when {
            nearBottom.first && !isExpanded -> isExpanded = true
            nearBottom.second && isExpanded -> isExpanded = false
        }
    }
    return isExpanded
}

/**
 * Material 3 Expressive Floating Action Dock hovering cleanly above the Detached Floating Pill Nav Bar.
 * Uses a single persistent pill shell so the CTA button stays locked at one exact baseline while the
 * summary label smoothly glides out horizontally with zero shape/height/shadow pop.
 */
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
    bottomClearance: Dp = 0.dp,
    expanded: Boolean = true
) {
    val cs = MaterialTheme.colorScheme
    val fireHaptic = rememberStudioHaptic()
    val ctaInteraction = remember { MutableInteractionSource() }
    val ctaPressed by ctaInteraction.collectIsPressedAsState()
    val ctaCorner by animateDpAsState(
        targetValue = if (ctaPressed && enabled) 14.dp else 24.dp,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "CtaMorphCorner"
    )
    val ctaScale by animateFloatAsState(
        targetValue = if (ctaPressed && enabled) 0.96f else 1f,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "CtaMorphScale"
    )
    val showFullDock = expanded || isError
    val dockStartPad by animateDpAsState(
        targetValue = if (showFullDock) 16.dp else 5.dp,
        animationSpec = tween(durationMillis = 220, easing = FastOutSlowInEasing),
        label = "DockStartPad"
    )
    val dockBg by animateColorAsState(
        targetValue = if (showFullDock) cs.surfaceContainerHighest.copy(alpha = 0.97f) else cs.surfaceContainerHighest.copy(alpha = 0f),
        animationSpec = tween(durationMillis = 200, easing = FastOutSlowInEasing),
        label = "DockBg"
    )
    val dockBorder by animateColorAsState(
        targetValue = when {
            !showFullDock -> Color.Transparent
            isError -> cs.error.copy(alpha = 0.45f)
            else -> cardHairlineColor()
        },
        animationSpec = tween(durationMillis = 200, easing = FastOutSlowInEasing),
        label = "DockBorder"
    )
    val dockShadow by animateDpAsState(
        targetValue = if (showFullDock) 3.dp else 0.dp,
        animationSpec = tween(durationMillis = 200, easing = FastOutSlowInEasing),
        label = "DockShadow"
    )
    val ctaShadow by animateDpAsState(
        targetValue = if (showFullDock) 0.dp else 3.dp,
        animationSpec = tween(durationMillis = 200, easing = FastOutSlowInEasing),
        label = "CtaShadow"
    )
    val ctaShape = RoundedCornerShape(ctaCorner)

    Box(
        modifier = modifier
            .fillMaxWidth()
            .padding(start = 12.dp, end = 12.dp, bottom = bottomClearance + 4.dp),
        contentAlignment = Alignment.CenterEnd
    ) {
        Row(
            modifier = Modifier
                .shadow(elevation = dockShadow, shape = CircleShape)
                .clip(CircleShape)
                .background(dockBg)
                .border(1.dp, dockBorder, CircleShape)
                .animateContentSize(animationSpec = tween(durationMillis = 220, easing = FastOutSlowInEasing))
                .padding(start = dockStartPad, end = 5.dp, top = 5.dp, bottom = 5.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.End
        ) {
            AnimatedVisibility(
                visible = showFullDock,
                modifier = Modifier.weight(1f, fill = false),
                enter = fadeIn(animationSpec = tween(durationMillis = 180, delayMillis = 40)) +
                    expandHorizontally(
                        animationSpec = tween(durationMillis = 220, easing = FastOutSlowInEasing),
                        expandFrom = Alignment.End
                    ),
                exit = fadeOut(animationSpec = tween(durationMillis = 110)) +
                    shrinkHorizontally(
                        animationSpec = tween(durationMillis = 180, easing = FastOutSlowInEasing),
                        shrinkTowards = Alignment.End
                    )
            ) {
                Column(modifier = Modifier.padding(end = 12.dp)) {
                    Text(
                        text = summaryTitle,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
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
            }
            Row(
                modifier = Modifier
                    .graphicsLayer {
                        scaleX = ctaScale
                        scaleY = ctaScale
                    }
                    .shadow(elevation = ctaShadow, shape = ctaShape)
                    .clip(ctaShape)
                    .background(
                        when {
                            !enabled -> cs.surfaceContainerHigh
                            isError -> cs.errorContainer
                            else -> cs.primary
                        }
                    )
                    .clickable(
                        interactionSource = ctaInteraction,
                        indication = LocalIndication.current,
                        enabled = enabled
                    ) {
                        fireHaptic(if (isError) StudioHaptic.REJECT else StudioHaptic.CONFIRM)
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
                        !enabled -> cs.onSurfaceVariant.copy(alpha = 0.55f)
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
                        !enabled -> cs.onSurfaceVariant.copy(alpha = 0.55f)
                        isError -> cs.onErrorContainer
                        else -> cs.onPrimary
                    },
                    maxLines = 1
                )
            }
        }
    }
}

/**
 * Material 3 Expressive Switch with checkmark/cross morphing thumb icon and semantic TOGGLE_ON / TOGGLE_OFF haptics.
 */
@Composable
fun ExpressiveSwitch(
    checked: Boolean,
    onCheckedChange: ((Boolean) -> Unit)?,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    val cs = MaterialTheme.colorScheme
    val fireHaptic = rememberStudioHaptic()
    Switch(
        checked = checked,
        onCheckedChange = if (onCheckedChange != null) { next ->
            fireHaptic(if (next) StudioHaptic.TOGGLE_ON else StudioHaptic.TOGGLE_OFF)
            onCheckedChange(next)
        } else null,
        modifier = modifier,
        enabled = enabled,
        thumbContent = {
            Icon(
                imageVector = if (checked) StudioIcons.Check else StudioIcons.Close,
                contentDescription = null,
                tint = if (checked) cs.primary else cs.surfaceContainerHighest,
                modifier = Modifier.size(SwitchDefaults.IconSize * 0.8f)
            )
        },
        colors = SwitchDefaults.colors(
            checkedThumbColor = cs.onPrimary,
            checkedTrackColor = cs.primary,
            uncheckedThumbColor = cs.outline,
            uncheckedTrackColor = cs.surfaceContainerHighest,
            uncheckedBorderColor = cs.outline
        )
    )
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
            .expressivePressClickable(pressedScale = 0.88f) {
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
    val fireHaptic = rememberStudioHaptic()
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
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
        targetValue = when {
            pressed -> 8.dp
            selected -> 20.dp
            else -> 10.dp
        },
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "PillMorph"
    )
    val scale by animateFloatAsState(
        targetValue = if (pressed) 0.95f else 1f,
        animationSpec = ExpressiveMotion.fastSpatial(),
        label = "PillScale"
    )
    val morphShape = RoundedCornerShape(cornerRadius)
    Box(
        modifier = modifier
            .scale(scale)
            .clip(morphShape)
            .background(bg)
            .border(
                width = 1.dp,
                color = if (selected) Color.Transparent else cardHairlineColor(),
                shape = morphShape
            )
            .clickable(
                interactionSource = interactionSource,
                indication = LocalIndication.current
            ) {
                fireHaptic(if (selected) StudioHaptic.TOGGLE_OFF else StudioHaptic.TOGGLE_ON)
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

    val isImplausible = hasSize && containerSizeBytes > 0L && sizeBytes!! > (containerSizeBytes * 105L) / 100L
    val label = when {
        isCalculating -> "Sizing..."
        hasSize -> {
            val prefix = if (isEstimated || isImplausible) "~" else ""
            val formatted = "$prefix\${formatBytes(sizeBytes!!)}"
            if (showShare && containerSizeBytes > 0L && !isImplausible) {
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
                if (!hasSize || isEstimated || isImplausible) {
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
            CircularProgressIndicator(
                modifier = Modifier.size(11.dp),
                strokeWidth = 1.6.dp,
                color = fg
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
    val fireHaptic = rememberStudioHaptic()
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
                fireHaptic(if (!checked) StudioHaptic.TOGGLE_ON else StudioHaptic.TOGGLE_OFF)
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
        ExpressiveSwitch(
            checked = active,
            onCheckedChange = if (enabled) onCheckedChange else null,
            enabled = enabled
        )
    }
}

@Immutable
data class StudioPickerOption(
    val value: String,
    val label: String,
    val hint: String = ""
)

val ISO_LANGUAGE_OPTIONS = listOf(
    StudioPickerOption("eng", "English", "ISO 639-2"),
    StudioPickerOption("jpn", "Japanese", "ISO 639-2"),
    StudioPickerOption("hin", "Hindi", "ISO 639-2"),
    StudioPickerOption("tam", "Tamil", "ISO 639-2"),
    StudioPickerOption("tel", "Telugu", "ISO 639-2"),
    StudioPickerOption("mal", "Malayalam", "ISO 639-2"),
    StudioPickerOption("kan", "Kannada", "ISO 639-2"),
    StudioPickerOption("ben", "Bengali", "ISO 639-2"),
    StudioPickerOption("mar", "Marathi", "ISO 639-2"),
    StudioPickerOption("guj", "Gujarati", "ISO 639-2"),
    StudioPickerOption("pan", "Punjabi", "ISO 639-2"),
    StudioPickerOption("urd", "Urdu", "ISO 639-2"),
    StudioPickerOption("spa", "Spanish", "ISO 639-2"),
    StudioPickerOption("fre", "French", "ISO 639-2"),
    StudioPickerOption("ger", "German", "ISO 639-2"),
    StudioPickerOption("ita", "Italian", "ISO 639-2"),
    StudioPickerOption("por", "Portuguese", "ISO 639-2"),
    StudioPickerOption("rus", "Russian", "ISO 639-2"),
    StudioPickerOption("chi", "Chinese", "ISO 639-2"),
    StudioPickerOption("kor", "Korean", "ISO 639-2"),
    StudioPickerOption("ara", "Arabic", "ISO 639-2"),
    StudioPickerOption("tur", "Turkish", "ISO 639-2"),
    StudioPickerOption("pol", "Polish", "ISO 639-2"),
    StudioPickerOption("dut", "Dutch", "ISO 639-2"),
    StudioPickerOption("swe", "Swedish", "ISO 639-2"),
    StudioPickerOption("nor", "Norwegian", "ISO 639-2"),
    StudioPickerOption("dan", "Danish", "ISO 639-2"),
    StudioPickerOption("fin", "Finnish", "ISO 639-2"),
    StudioPickerOption("vie", "Vietnamese", "ISO 639-2"),
    StudioPickerOption("tha", "Thai", "ISO 639-2"),
    StudioPickerOption("ind", "Indonesian", "ISO 639-2"),
    StudioPickerOption("may", "Malay", "ISO 639-2"),
    StudioPickerOption("ukr", "Ukrainian", "ISO 639-2"),
    StudioPickerOption("ces", "Czech", "ISO 639-2"),
    StudioPickerOption("slk", "Slovak", "ISO 639-2"),
    StudioPickerOption("hun", "Hungarian", "ISO 639-2"),
    StudioPickerOption("ron", "Romanian", "ISO 639-2"),
    StudioPickerOption("bul", "Bulgarian", "ISO 639-2"),
    StudioPickerOption("hrv", "Croatian", "ISO 639-2"),
    StudioPickerOption("srp", "Serbian", "ISO 639-2"),
    StudioPickerOption("gre", "Greek", "ISO 639-2"),
    StudioPickerOption("heb", "Hebrew", "ISO 639-2"),
    StudioPickerOption("per", "Persian", "ISO 639-2"),
    StudioPickerOption("fil", "Filipino", "ISO 639-2"),
    StudioPickerOption("und", "Undetermined", "Default"),
    StudioPickerOption("zxx", "No Linguistic Content", "Silent / SFX")
)

val BCP47_LANGUAGE_OPTIONS = listOf(
    StudioPickerOption("en", "English", "Generic"),
    StudioPickerOption("en-US", "English (United States)", "US"),
    StudioPickerOption("en-GB", "English (United Kingdom)", "UK"),
    StudioPickerOption("ja", "Japanese", "Generic"),
    StudioPickerOption("ja-JP", "Japanese (Japan)", "JP"),
    StudioPickerOption("hi", "Hindi", "Generic"),
    StudioPickerOption("hi-IN", "Hindi (India)", "IN"),
    StudioPickerOption("ta", "Tamil", "Generic"),
    StudioPickerOption("ta-IN", "Tamil (India)", "IN"),
    StudioPickerOption("te", "Telugu", "Generic"),
    StudioPickerOption("te-IN", "Telugu (India)", "IN"),
    StudioPickerOption("ml-IN", "Malayalam (India)", "IN"),
    StudioPickerOption("kn-IN", "Kannada (India)", "IN"),
    StudioPickerOption("bn-IN", "Bengali (India)", "IN"),
    StudioPickerOption("mr-IN", "Marathi (India)", "IN"),
    StudioPickerOption("ur-PK", "Urdu (Pakistan)", "PK"),
    StudioPickerOption("es", "Spanish", "Generic"),
    StudioPickerOption("es-ES", "Spanish (Spain)", "ES"),
    StudioPickerOption("es-419", "Spanish (Latin America)", "419"),
    StudioPickerOption("fr", "French", "Generic"),
    StudioPickerOption("fr-FR", "French (France)", "FR"),
    StudioPickerOption("fr-CA", "French (Canada)", "CA"),
    StudioPickerOption("de", "German", "Generic"),
    StudioPickerOption("de-DE", "German (Germany)", "DE"),
    StudioPickerOption("it", "Italian", "Generic"),
    StudioPickerOption("it-IT", "Italian (Italy)", "IT"),
    StudioPickerOption("pt", "Portuguese", "Generic"),
    StudioPickerOption("pt-BR", "Portuguese (Brazil)", "BR"),
    StudioPickerOption("pt-PT", "Portuguese (Portugal)", "PT"),
    StudioPickerOption("ru", "Russian", "RU"),
    StudioPickerOption("zh-Hans", "Chinese (Simplified)", "Hans"),
    StudioPickerOption("zh-Hant", "Chinese (Traditional)", "Hant"),
    StudioPickerOption("zh-CN", "Chinese (Mainland China)", "CN"),
    StudioPickerOption("zh-TW", "Chinese (Taiwan)", "TW"),
    StudioPickerOption("ko", "Korean", "Generic"),
    StudioPickerOption("ko-KR", "Korean (South Korea)", "KR"),
    StudioPickerOption("ar", "Arabic", "AR"),
    StudioPickerOption("tr", "Turkish", "TR"),
    StudioPickerOption("pl", "Polish", "PL"),
    StudioPickerOption("nl", "Dutch", "NL"),
    StudioPickerOption("sv", "Swedish", "SV"),
    StudioPickerOption("vi", "Vietnamese", "VI"),
    StudioPickerOption("th", "Thai", "TH"),
    StudioPickerOption("id", "Indonesian", "ID"),
    StudioPickerOption("uk", "Ukrainian", "UK"),
    StudioPickerOption("und", "Undetermined", "Fallback")
)

val SUBTITLE_CHARSET_OPTIONS = listOf(
    StudioPickerOption("UTF-8", "Unicode UTF-8", "Recommended"),
    StudioPickerOption("UTF-16LE", "Unicode UTF-16 Little Endian", "Unicode"),
    StudioPickerOption("UTF-16BE", "Unicode UTF-16 Big Endian", "Unicode"),
    StudioPickerOption("Windows-1252", "Western European (CP1252)", "EN / FR / DE / ES"),
    StudioPickerOption("ISO-8859-1", "Latin-1 Western European", "Western"),
    StudioPickerOption("ISO-8859-15", "Latin-9 Western European", "Euro"),
    StudioPickerOption("Windows-1250", "Central European (CP1250)", "PL / CS / HU"),
    StudioPickerOption("ISO-8859-2", "Latin-2 Central European", "Central EU"),
    StudioPickerOption("Windows-1251", "Cyrillic (CP1251)", "RU / UK / BG"),
    StudioPickerOption("KOI8-R", "Cyrillic KOI8-R", "Russian"),
    StudioPickerOption("Windows-1253", "Greek (CP1253)", "Greek"),
    StudioPickerOption("Windows-1254", "Turkish (CP1254)", "Turkish"),
    StudioPickerOption("Windows-1255", "Hebrew (CP1255)", "Hebrew"),
    StudioPickerOption("Windows-1256", "Arabic (CP1256)", "Arabic"),
    StudioPickerOption("Windows-1257", "Baltic (CP1257)", "Baltic"),
    StudioPickerOption("Windows-1258", "Vietnamese (CP1258)", "Vietnamese"),
    StudioPickerOption("Shift_JIS", "Japanese Shift-JIS", "Japanese"),
    StudioPickerOption("EUC-JP", "Japanese EUC-JP", "Japanese"),
    StudioPickerOption("EUC-KR", "Korean EUC-KR", "Korean"),
    StudioPickerOption("GB18030", "Chinese GB18030", "Simplified"),
    StudioPickerOption("GBK", "Chinese GBK", "Simplified"),
    StudioPickerOption("Big5", "Chinese Big5", "Traditional"),
    StudioPickerOption("TIS-620", "Thai TIS-620", "Thai"),
    StudioPickerOption("ASCII", "US-ASCII", "Basic Latin")
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudioOptionPickerField(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    placeholder: String,
    options: List<StudioPickerOption>,
    sheetTitle: String = label,
    allowClear: Boolean = false,
    modifier: Modifier = Modifier
) {
    val cs = MaterialTheme.colorScheme
    val fireHaptic = rememberStudioHaptic()
    var sheetOpen by remember { mutableStateOf(false) }

    val matchedOption = remember(value, options) {
        options.firstOrNull { it.value.equals(value.trim(), ignoreCase = true) }
    }

    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = cs.onSurfaceVariant,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(cs.surfaceContainerLow)
                .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
                .clickable {
                    fireHaptic(StudioHaptic.TICK)
                    sheetOpen = true
                }
                .padding(horizontal = 11.dp, vertical = 9.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            if (value.isNotBlank()) {
                Text(
                    text = value,
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontFamily = StudioMonoFont,
                        fontWeight = FontWeight.SemiBold
                    ),
                    color = cs.onSurface,
                    maxLines = 1
                )
                if (matchedOption != null) {
                    Text(
                        text = "· \${matchedOption.label}",
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                } else {
                    Spacer(modifier = Modifier.weight(1f))
                }
            } else {
                Text(
                    text = placeholder,
                    style = MaterialTheme.typography.bodyMedium.copy(fontFamily = StudioMonoFont),
                    color = cs.onSurfaceVariant.copy(alpha = 0.65f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
            }
            Icon(
                imageVector = StudioIcons.ChevronDown,
                contentDescription = "Choose $label",
                tint = cs.onSurfaceVariant,
                modifier = Modifier.size(14.dp)
            )
        }
    }

    if (sheetOpen) {
        var query by remember { mutableStateOf("") }
        val trimmedQuery = query.trim()
        val filtered = remember(trimmedQuery, options) {
            if (trimmedQuery.isEmpty()) options
            else options.filter { opt ->
                opt.value.contains(trimmedQuery, ignoreCase = true) ||
                    opt.label.contains(trimmedQuery, ignoreCase = true) ||
                    opt.hint.contains(trimmedQuery, ignoreCase = true)
            }
        }
        val exactMatch = remember(trimmedQuery, options) {
            options.any { it.value.equals(trimmedQuery, ignoreCase = true) }
        }

        ModalBottomSheet(
            onDismissRequest = { sheetOpen = false },
            containerColor = cs.surfaceContainerLow,
            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
            dragHandle = {
                BottomSheetDefaults.DragHandle(color = cs.onSurfaceVariant.copy(alpha = 0.35f))
            }
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .fillMaxHeight(0.76f)
                    .navigationBarsPadding()
                    .padding(horizontal = 18.dp, vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = sheetTitle,
                        style = MaterialTheme.typography.titleLarge,
                        color = cs.onSurface
                    )
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        if (allowClear && value.isNotBlank()) {
                            Text(
                                text = "Clear",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = cs.error,
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .background(cs.errorContainer.copy(alpha = 0.7f))
                                    .clickable {
                                        fireHaptic(StudioHaptic.TICK)
                                        onValueChange("")
                                        sheetOpen = false
                                    }
                                    .padding(horizontal = 10.dp, vertical = 5.dp)
                            )
                        }
                        Box(
                            modifier = Modifier
                                .size(28.dp)
                                .clip(CircleShape)
                                .background(cs.surfaceContainerHigh)
                                .clickable { sheetOpen = false },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(StudioIcons.Close, "Close", tint = cs.onSurfaceVariant, modifier = Modifier.size(14.dp))
                        }
                    }
                }

                // Search or custom code box
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(cs.surfaceContainer)
                        .border(1.dp, cardHairlineColor(), RoundedCornerShape(14.dp))
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(StudioIcons.Search, null, tint = cs.onSurfaceVariant, modifier = Modifier.size(16.dp))
                    Box(modifier = Modifier.weight(1f)) {
                        if (query.isEmpty()) {
                            Text(
                                text = "Search supported options or type custom code...",
                                style = MaterialTheme.typography.bodySmall,
                                color = cs.onSurfaceVariant.copy(alpha = 0.7f),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                        BasicTextField(
                            value = query,
                            onValueChange = { query = it },
                            singleLine = true,
                            textStyle = MaterialTheme.typography.bodyMedium.copy(color = cs.onSurface),
                            cursorBrush = SolidColor(cs.primary),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                    if (query.isNotEmpty()) {
                        Box(
                            modifier = Modifier
                                .size(20.dp)
                                .clip(CircleShape)
                                .background(cs.surfaceContainerHigh)
                                .clickable { query = "" },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(StudioIcons.Close, "Clear search", tint = cs.onSurfaceVariant, modifier = Modifier.size(11.dp))
                        }
                    }
                }

                if (trimmedQuery.isNotEmpty() && !exactMatch) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(cs.primaryContainer.copy(alpha = 0.65f))
                            .border(1.dp, cs.primary.copy(alpha = 0.35f), RoundedCornerShape(14.dp))
                            .clickable {
                                fireHaptic(StudioHaptic.CONFIRM)
                                onValueChange(trimmedQuery)
                                sheetOpen = false
                            }
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Use custom value",
                                style = MaterialTheme.typography.labelSmall,
                                color = cs.onPrimaryContainer.copy(alpha = 0.8f)
                            )
                            Text(
                                text = trimmedQuery,
                                style = MaterialTheme.typography.titleSmall.copy(fontFamily = StudioMonoFont),
                                color = cs.onPrimaryContainer
                            )
                        }
                        Icon(StudioIcons.Check, null, tint = cs.onPrimaryContainer, modifier = Modifier.size(16.dp))
                    }
                }

                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                    contentPadding = PaddingValues(bottom = 16.dp)
                ) {
                    items(filtered, key = { it.value }) { opt ->
                        val selected = value.trim().equals(opt.value, ignoreCase = true)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (selected) cs.secondaryContainer else cs.surfaceContainer)
                                .border(
                                    1.dp,
                                    if (selected) cs.primary.copy(alpha = 0.35f) else cardHairlineColor(),
                                    RoundedCornerShape(14.dp)
                                )
                                .clickable {
                                    fireHaptic(StudioHaptic.CONFIRM)
                                    onValueChange(opt.value)
                                    sheetOpen = false
                                }
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (selected) cs.primary else cs.surfaceContainerHigh)
                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Text(
                                    text = opt.value,
                                    style = MaterialTheme.typography.labelMedium.copy(
                                        fontFamily = StudioMonoFont,
                                        fontWeight = FontWeight.Bold
                                    ),
                                    color = if (selected) cs.onPrimary else cs.onSurface
                                )
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = opt.label,
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                    color = if (selected) cs.onSecondaryContainer else cs.onSurface,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                if (opt.hint.isNotBlank()) {
                                    Text(
                                        text = opt.hint,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (selected) cs.onSecondaryContainer.copy(alpha = 0.78f) else cs.onSurfaceVariant,
                                        maxLines = 1
                                    )
                                }
                            }
                            if (selected) {
                                Icon(
                                    imageVector = StudioIcons.Check,
                                    contentDescription = "Selected",
                                    tint = cs.onSecondaryContainer,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
`;

  const mainActivityKt = `package ${pkg}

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
import ${pkg}.data.model.AdvancedMkvSettings
import ${pkg}.data.model.AppAccentPalette
import ${pkg}.data.model.AppContrastLevel
import ${pkg}.data.model.AppThemeMode
import ${pkg}.data.model.JobStatus
import ${pkg}.data.model.MkvTool
import ${pkg}.ui.components.*
import ${pkg}.ui.screens.*
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalStreamPalette
import ${pkg}.ui.theme.MkvStudioTheme
import ${pkg}.ui.theme.StudioMonoFont
import ${pkg}.viewmodel.MkvStudioUiState
import ${pkg}.viewmodel.MkvStudioViewModel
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
        version = "v${config.versionName}",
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
                            Uri.parse("package:\${context.packageName}")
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
                                    text = "${config.appName}",
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                val mkvMergeVerRaw = state.toolVersions[MkvTool.MKVMERGE]
                                val mkvToolNixLabel = remember(mkvMergeVerRaw) {
                                    val raw = mkvMergeVerRaw.orEmpty().trim()
                                    val verMatch = Regex("""(?i)(?:^|\\s|v)(\\d+(?:\\.\\d+)+)""").find(raw)?.groupValues?.getOrNull(1)
                                    val cleanFallback = "${config.mkvToolNixVersion.replace(/^v+/i, '')}"
                                    when {
                                        verMatch != null -> "MKVToolNix v\$verMatch"
                                        raw.equals("Not installed", ignoreCase = true) -> "MKVToolNix · Not installed"
                                        else -> "MKVToolNix v\$cleanFallback"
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
                                            if (state.chapters.isNotEmpty()) "Chapters (\${state.chapters.size})" else "Chapters"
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
                                "\${formatBytes(state.cacheUsageBytes)} reclaimable · \${formatBytes(state.availableStorageBytes)} free"
                            } else {
                                "Clean · \${formatBytes(state.availableStorageBytes)} free"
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
                badge = "v\${BuildConfig.VERSION_NAME}",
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
                            text = "${config.appName}",
                            style = MaterialTheme.typography.titleLarge,
                            color = cs.onSurface
                        )
                        Text(
                            text = "v\${BuildConfig.VERSION_NAME} (Build \${BuildConfig.VERSION_CODE})",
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
`;

  const multiplexerScreenKt = `package ${pkg}.ui.screens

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
import ${pkg}.data.model.EditableTrack
import ${pkg}.data.model.RecentFileEntry
import ${pkg}.data.model.SplitConfig
import ${pkg}.data.model.SplitMode
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalStreamPalette
import ${pkg}.ui.theme.StudioMonoFont
import ${pkg}.viewmodel.MkvStudioUiState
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
                                    MicroChip(label = "\${state.tracks.size} tracks")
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
                                "All (\${state.tracks.size})",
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
                                text = "$selectedCount of \${state.tracks.size} selected · Tap to edit",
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
                key = { _, track -> "mux_track_\${track.id}" },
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
                                    .firstOrNull { it.key == "mux_track_\${track.id}" }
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
                                    text = track.name.ifBlank { "\${track.codec} #\${track.sourceTrackId}" },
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
                                        else -> "\${ch}ch"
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
                                        label = "\${if (track.delayMs > 0) "+" else ""}\${track.delayMs}ms",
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
                                                val curInfo = visibleItems.firstOrNull { it.key == "mux_track_\${track.id}" }
                                                    ?: return@detectDragGestures
                                                val trackKeys = list.map { "mux_track_\${it.id}" }.toSet()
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
                                                val curInfo = visibleItems.firstOrNull { it.key == "mux_track_\${track.id}" }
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
                                                    val nextInfo = visibleItems.firstOrNull { it.key == "mux_track_\${next.id}" }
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
                                                    val prevInfo = visibleItems.firstOrNull { it.key == "mux_track_\${prev.id}" }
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
                    badge = if (state.appendedFiles.isEmpty()) "None" else "+\${state.appendedFiles.size} part(s)",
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
                                        MicroChip(label = "+\${idx + 1}", emphasized = true, monospace = true)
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
                    hasCover -> "Cover · \${state.attachments.size}"
                    else -> "\${state.attachments.size} file(s)"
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
                                            text = "\${att.contentType} · \${formatBytes(att.sizeBytes)}",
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
                    else -> "\${state.splitConfig.mode.label}: \${state.splitConfig.value}"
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
                    "\${formatBytes(state.availableStorageBytes)} free"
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
                                text = "Estimated output: \${if (estimatedOutputBytes > 0L) formatBytes(estimatedOutputBytes) else "—"}",
                                style = MaterialTheme.typography.bodyMedium,
                                color = cs.onSurface
                            )
                            Text(
                                text = "Available free space: \${formatBytes(state.availableStorageBytes)}",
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
                                        text = "Clear \${formatBytes(state.cacheUsageBytes)}",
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
                                text = "Not enough free space for safe muxing. Free up at least \${formatBytes(requiredBytes - state.availableStorageBytes)}.",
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
            "~\${formatBytes(estimatedOutputBytes)} · $selectedCount/\${state.tracks.size} tracks"
        } else {
            "$selectedCount/\${state.tracks.size} tracks selected"
        }
        val muxSummarySub = when {
            lowSpaceWarning -> "Needs \${formatBytes(requiredBytes)} free"
            effectiveOverwrite -> "Replaces \${state.activeFileName}"
            isSplitActive -> "Split mode: \${state.splitConfig.mode.label}"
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
                            text = "Track #\${trackToEdit.sourceTrackId} Properties",
                            style = MaterialTheme.typography.titleLarge,
                            color = cs.onSurface
                        )
                        Text(
                            text = "\${trackToEdit.codec} · \${trackToEdit.sourceLabel}",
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
                        text = "Warning: zlib header compression on \${trackToEdit.type} tracks breaks many hardware players and TVs.",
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
                                    text = "\${entry.containerType} · \${formatBytes(entry.sizeBytes)}",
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
                                text = "\${draft.size} tracks · \${if (hasChanges) "Unsaved changes" else "Hold row or drag grip"}",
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
                                            .firstOrNull { it.key == "reorder_\${hitTrack.id}" }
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
                            key = { _, track -> "reorder_\${track.id}" },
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
                text = "\${idx + 1}",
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
                text = track.name.ifBlank { "\${shortCodec} #\${track.sourceTrackId}" },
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
`;

  const extractorScreenKt = `package ${pkg}.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import ${pkg}.core.engine.MkvCommandBuilder
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.StudioMonoFont
import ${pkg}.viewmodel.MkvStudioUiState

@Composable
fun ExtractorScreen(
    state: MkvStudioUiState,
    listState: LazyListState,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit,
    onMeasureTrackSize: (Int) -> Unit,
    onExtract: (
        trackIds: Set<Int>,
        attachmentIds: Set<Int>,
        extractChapters: Boolean,
        chaptersSimpleOgm: Boolean,
        extractTags: Boolean,
        extractCuesheet: Boolean,
        extractTimestampsV2: Boolean
    ) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    if (state.activeFilePath == null) {
        EmptyToolPlaceholder(
            icon = StudioIcons.Download,
            title = "Stream & Asset Extractor",
            subtitle = "Open an MKV or WebM container to demux raw video, audio, subtitle streams, fonts, and chapters.",
            onOpenFile = onOpenFile
        )
        return
    }

    val internalTracks = remember(state.tracks) { state.tracks.filterNot { it.isExternal } }
    val internalAttachments = remember(state.attachments) { state.attachments.filterNot { it.isExternal } }

    var typeFilter by remember { mutableStateOf<String?>(null) }
    var selectedTrackIds by remember(state.activeFilePath) { mutableStateOf(emptySet<Int>()) }
    var selectedAttIds by remember(state.activeFilePath) { mutableStateOf(emptySet<Int>()) }
    var extractChapters by remember(state.activeFilePath) { mutableStateOf(false) }
    var chaptersOgm by remember(state.activeFilePath) { mutableStateOf(false) }
    var extractTags by remember(state.activeFilePath) { mutableStateOf(false) }
    var extractCuesheet by remember(state.activeFilePath) { mutableStateOf(false) }
    var extractTimestamps by remember(state.activeFilePath) { mutableStateOf(false) }

    val visibleTracks = remember(internalTracks, typeFilter) {
        if (typeFilter == null) internalTracks else internalTracks.filter { it.type == typeFilter }
    }

    val totalSelected = selectedTrackIds.size +
        selectedAttIds.size +
        (if (extractChapters) 1 else 0) +
        (if (extractTags) 1 else 0) +
        (if (extractCuesheet) 1 else 0) +
        (if (extractTimestamps) 1 else 0)

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(
                start = 14.dp,
                end = 14.dp,
                top = 8.dp,
                bottom = bottomNavInset + 92.dp
            ),
            verticalArrangement = Arrangement.spacedBy(0.dp)
        ) {
            if (!state.isMatroskaContainer) {
                item(key = "non_mkv_notice") {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 10.dp)
                            .clip(CardShape18)
                            .background(cs.errorContainer)
                            .padding(12.dp)
                    ) {
                        Text(
                            text = "mkvextract requires a Matroska (.mkv/.mka/.webm) file. Remux this \${state.containerType} file in the Mux tab first.",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onErrorContainer
                        )
                    }
                }
            }

            // Connected Morphing ButtonGroup Filters + Select All / Clear
            item(key = "extract_filters") {
                val filterOptions = listOf(null, "video", "audio", "subtitles")
                val filterIdx = filterOptions.indexOf(typeFilter).coerceAtLeast(0)
                Column(
                    modifier = Modifier.padding(bottom = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    ExpressiveConnectedButtonGroup(
                        items = listOf("All (\${internalTracks.size})", "Video", "Audio", "Subs"),
                        selectedIndex = filterIdx,
                        onSelect = { idx ->
                            val picked = filterOptions[idx]
                            typeFilter = if (idx > 0 && typeFilter == picked) null else picked
                        }
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Elementary Tracks",
                            style = MaterialTheme.typography.titleMedium,
                            color = cs.onSurface
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Text(
                                text = "Select All",
                                style = MaterialTheme.typography.labelMedium,
                                color = cs.primary,
                                modifier = Modifier.clickable {
                                    selectedTrackIds = selectedTrackIds + visibleTracks.map { it.id }
                                }
                            )
                            Text(
                                text = "Clear",
                                style = MaterialTheme.typography.labelMedium,
                                color = cs.onSurfaceVariant,
                                modifier = Modifier.clickable {
                                    selectedTrackIds = selectedTrackIds - visibleTracks.map { it.id }.toSet()
                                }
                            )
                        }
                    }
                }
            }

            itemsIndexed(
                items = visibleTracks,
                key = { _, it -> "ext_track_\${it.id}" },
                contentType = { _, _ -> "ext_track_card" }
            ) { idx, track ->
                val checked = track.id in selectedTrackIds
                val ext = remember(track.codecId, track.codec) {
                    ".\${MkvCommandBuilder.codecToExtension(track.codecId, track.codec)}"
                }
                val shape = segmentedItemShape(idx, visibleTracks.size, outer = 22.dp, inner = 5.dp)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = if (idx == 0) 0.dp else 2.5.dp)
                        .clip(shape)
                        .background(if (checked) cs.primaryContainer.copy(alpha = 0.42f) else cs.surfaceContainer)
                        .border(
                            1.dp,
                            if (checked) cs.primary.copy(alpha = 0.45f) else cardHairlineColor(),
                            shape
                        )
                        .clickable {
                            selectedTrackIds = if (checked) selectedTrackIds - track.id else selectedTrackIds + track.id
                        }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    ExpressiveCheckBox(
                        checked = checked,
                        onCheckedChange = { c ->
                            selectedTrackIds = if (c) selectedTrackIds + track.id else selectedTrackIds - track.id
                        }
                    )
                    StreamTypeBadge(type = track.type, size = 32.dp)
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(
                            text = track.name.ifBlank { "\${track.codec} #\${track.sourceTrackId}" },
                            style = MaterialTheme.typography.titleMedium,
                            color = cs.onSurface,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            MicroChip(label = track.language.uppercase(), monospace = true)
                            TrackSizeButton(
                                sizeBytes = track.sizeBytes,
                                containerSizeBytes = state.fileSizeBytes,
                                isEstimated = track.isSizeEstimated,
                                isCalculating = track.isCalculatingSize,
                                onMeasureSize = { onMeasureTrackSize(track.id) }
                            )
                        }
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(9.dp))
                            .background(if (checked) cs.primary else cs.surfaceContainerHigh)
                            .padding(horizontal = 8.dp, vertical = 5.dp)
                    ) {
                        Text(
                            text = ext,
                            style = MaterialTheme.typography.labelMedium,
                            fontFamily = StudioMonoFont,
                            fontWeight = FontWeight.Bold,
                            color = if (checked) cs.onPrimary else cs.primary
                        )
                    }
                }
            }

            if (internalAttachments.isNotEmpty()) {
                item(key = "ext_att_header") {
                    Text(
                        text = "Embedded Attachments (\${internalAttachments.size})",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface,
                        modifier = Modifier.padding(top = 12.dp, bottom = 6.dp)
                    )
                }
                itemsIndexed(
                    items = internalAttachments,
                    key = { _, it -> "ext_att_\${it.id}" },
                    contentType = { _, _ -> "ext_att_card" }
                ) { idx, att ->
                    val checked = att.id in selectedAttIds
                    val shape = segmentedItemShape(idx, internalAttachments.size, outer = 20.dp, inner = 5.dp)
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = if (idx == 0) 0.dp else 2.5.dp)
                            .clip(shape)
                            .background(if (checked) cs.primaryContainer.copy(alpha = 0.42f) else cs.surfaceContainer)
                            .border(1.dp, cardHairlineColor(), shape)
                            .clickable {
                                selectedAttIds = if (checked) selectedAttIds - att.id else selectedAttIds + att.id
                            }
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        ExpressiveCheckBox(
                            checked = checked,
                            onCheckedChange = { c ->
                                selectedAttIds = if (c) selectedAttIds + att.id else selectedAttIds - att.id
                            }
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = att.fileName,
                                style = MaterialTheme.typography.labelLarge,
                                color = cs.onSurface,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = "\${att.contentType} · \${formatBytes(att.sizeBytes)}",
                                style = MaterialTheme.typography.bodySmall,
                                color = cs.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            // Metadata & Timing Exports
            item(key = "ext_meta") {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 12.dp)
                        .clip(CardShape20)
                        .background(cs.surfaceContainer)
                        .border(1.dp, cardHairlineColor(), CardShape20)
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = "Container Metadata & Timing",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface
                    )
                    ExtractMetaRow(
                        label = "Chapters (\${state.sourceChapterCount})",
                        ext = if (chaptersOgm) ".txt" else ".xml",
                        checked = extractChapters,
                        onCheckedChange = { extractChapters = it }
                    )
                    if (extractChapters) {
                        ExpressiveConnectedButtonGroup(
                            items = listOf("Matroska XML", "Simple OGM (.txt)"),
                            selectedIndex = if (chaptersOgm) 1 else 0,
                            onSelect = { chaptersOgm = it == 1 }
                        )
                    }
                    ExtractMetaRow(
                        label = "Global Tags (\${state.globalTagsCount})",
                        ext = ".xml",
                        checked = extractTags,
                        onCheckedChange = { extractTags = it }
                    )
                    ExtractMetaRow(
                        label = "Cuesheet",
                        ext = ".cue",
                        checked = extractCuesheet,
                        onCheckedChange = { extractCuesheet = it }
                    )
                    ExtractMetaRow(
                        label = "Timestamps v2 (selected or all)",
                        ext = ".txt",
                        checked = extractTimestamps,
                        onCheckedChange = { extractTimestamps = it }
                    )
                }
            }
        }

        val isAtBottom = rememberIsAtEndOfList(listState)
        StickyActionBar(
            summaryTitle = "$totalSelected asset\${if (totalSelected == 1) "" else "s"} selected",
            summarySubtitle = if (state.isMatroskaContainer) "Demux with mkvextract" else "Requires Matroska container",
            buttonLabel = "Extract Selected",
            buttonIcon = StudioIcons.Download,
            enabled = state.isMatroskaContainer && totalSelected > 0,
            bottomClearance = bottomNavInset,
            expanded = isAtBottom,
            modifier = Modifier.align(Alignment.BottomCenter),
            onClick = {
                onExtract(
                    selectedTrackIds,
                    selectedAttIds,
                    extractChapters,
                    chaptersOgm,
                    extractTags,
                    extractCuesheet,
                    extractTimestamps
                )
            }
        )
    }
}

@Composable
private fun ExtractMetaRow(
    label: String,
    ext: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    val cs = MaterialTheme.colorScheme
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(cs.surfaceContainerLow)
            .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
            .clickable { onCheckedChange(!checked) }
            .padding(horizontal = 10.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        ExpressiveCheckBox(checked = checked, onCheckedChange = onCheckedChange)
        Text(
            text = label,
            style = MaterialTheme.typography.bodyMedium,
            color = cs.onSurface,
            modifier = Modifier.weight(1f)
        )
        MicroChip(label = ext, emphasized = checked, monospace = true)
    }
}

@Composable
fun EmptyToolPlaceholder(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    title: String,
    subtitle: String,
    onOpenFile: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heroAccentCard(shape = CardShape24)
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(cs.primaryContainer.copy(alpha = 0.65f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, null, tint = cs.onPrimaryContainer, modifier = Modifier.size(22.dp))
            }
            Text(title, style = MaterialTheme.typography.titleLarge, color = cs.onSurface)
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = cs.onSurfaceVariant,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
            Row(
                modifier = Modifier
                    .padding(top = 4.dp)
                    .clip(PillShape16)
                    .background(cs.primary)
                    .clickable(onClick = onOpenFile)
                    .padding(horizontal = 18.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Icon(StudioIcons.FolderOpen, null, tint = cs.onPrimary, modifier = Modifier.size(16.dp))
                Text("Open File", style = MaterialTheme.typography.labelLarge, color = cs.onPrimary)
            }
        }
    }
}
`;

  const headerEditorScreenKt = `package ${pkg}.ui.screens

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
import ${pkg}.data.model.EditableTrack
import ${pkg}.data.model.GlobalTagFields
import ${pkg}.data.model.PropEditAttachmentOpType
import ${pkg}.data.model.TrackStatsAction
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalStreamPalette
import ${pkg}.ui.theme.StudioMonoFont
import ${pkg}.viewmodel.MkvStudioUiState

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
                            text = "mkvpropedit only edits Matroska / WebM containers. Remux this \${state.containerType} file to MKV first.",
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
                    badge = if (pendingAttChanges > 0) "$pendingAttChanges queued" else "\${internalAttachments.size} embedded",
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
                                    PropEditAttachmentOpType.REPLACE -> "REPLACE #\${op.targetAttachmentId}"
                                    PropEditAttachmentOpType.UPDATE -> "RENAME #\${op.targetAttachmentId}"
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
                                                text = "#\${att.id} · \${att.fileName}",
                                                style = MaterialTheme.typography.labelLarge,
                                                color = if (marked) cs.onErrorContainer else cs.onSurface,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = "\${att.contentType} · \${formatBytes(att.sizeBytes)}",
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
                key = { _, it -> "hdr_track_\${it.id}" },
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
                                    text = "Track @\${track.trackNumber} · \${track.codec}",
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
            summaryTitle = if (totalEdits > 0) "$totalEdits pending change\${if (totalEdits == 1) "" else "s"}" else "No unsaved changes",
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
`;

  const chapterEditorScreenKt = `package ${pkg}.ui.screens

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
import ${pkg}.core.engine.MkvCommandBuilder
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalStreamPalette
import ${pkg}.ui.theme.StudioMonoFont
import ${pkg}.viewmodel.MkvStudioUiState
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

    var newTitle by remember(state.chapters.size) { mutableStateOf("Chapter \${state.chapters.size + 1}") }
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
                            text = "mkvpropedit only edits Matroska / WebM chapters. Remux this \${state.containerType} file to MKV first.",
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
                                text = "\${state.chapters.size} markers · \${formatDuration(timelineTotalSec)}",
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
                                            text = "\${ch.startTime} → \${ch.endTime}",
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
                                    placeholder = { Text("00:00 Intro\\n04:32 Main Scene\\n12:15 Finale") },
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
                key = { _, ch -> "chapter_\${ch.uid}" },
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
                            text = "\${ch.startTime} → \${ch.endTime} · \${ch.language.uppercase()}",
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
            summaryTitle = "\${state.chapters.size} chapter\${if (state.chapters.size == 1) "" else "s"}",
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
`;

  const inspectorScreenKt = `package ${pkg}.ui.screens

import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.unit.sp
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.StudioMonoFont
import ${pkg}.viewmodel.MkvStudioUiState
import java.util.Locale

private data class InspectorRowItem(
    val label: String,
    val value: String,
    val monospace: Boolean = false
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun InspectorScreen(
    state: MkvStudioUiState,
    scrollState: ScrollState,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val clipboard = LocalClipboardManager.current

    if (state.activeFilePath == null) {
        EmptyToolPlaceholder(
            icon = StudioIcons.Database,
            title = "Container & EBML Inspector",
            subtitle = "Inspect structured container metadata, elementary stream details, attachments, chapters, and the raw mkvinfo EBML element tree.",
            onOpenFile = onOpenFile
        )
        return
    }

    var viewMode by remember { mutableStateOf("structured") }
    var searchQuery by remember { mutableStateOf("") }
    var copiedFeedback by remember { mutableStateOf(false) }

    LaunchedEffect(copiedFeedback) {
        if (copiedFeedback) {
            kotlinx.coroutines.delay(1600)
            copiedFeedback = false
        }
    }

    val videoBytes = remember(state.tracks) { state.tracks.filter { it.type == "video" }.sumOf { it.sizeBytes ?: 0L } }
    val audioBytes = remember(state.tracks) { state.tracks.filter { it.type == "audio" }.sumOf { it.sizeBytes ?: 0L } }
    val subBytes = remember(state.tracks) { state.tracks.filter { it.type == "subtitles" }.sumOf { it.sizeBytes ?: 0L } }
    val attBytes = remember(state.attachments) { state.attachments.sumOf { it.sizeBytes } }

    val containerRows = remember(
        state.activeFileName,
        state.segmentTitle,
        state.containerType,
        state.durationSeconds,
        state.fileSizeBytes,
        state.muxingApp,
        state.writingApp,
        state.dateUtc,
        state.segmentUid,
        state.globalTagsCount
    ) {
        buildList {
            add(InspectorRowItem("File Name", state.activeFileName, monospace = true))
            if (state.segmentTitle.isNotBlank()) add(InspectorRowItem("Segment Title", state.segmentTitle))
            add(InspectorRowItem("Container Format", state.containerType.ifBlank { "Matroska" }))
            if (state.durationSeconds > 0L) add(InspectorRowItem("Duration", formatDuration(state.durationSeconds), monospace = true))
            if (state.fileSizeBytes > 0L) add(InspectorRowItem("File Size", formatBytes(state.fileSizeBytes), monospace = true))
            if (state.muxingApp.isNotBlank()) add(InspectorRowItem("Muxing App", state.muxingApp, monospace = true))
            if (state.writingApp.isNotBlank()) add(InspectorRowItem("Writing App", state.writingApp, monospace = true))
            if (state.dateUtc.isNotBlank()) add(InspectorRowItem("Date UTC", state.dateUtc, monospace = true))
            if (state.segmentUid.isNotBlank()) add(InspectorRowItem("Segment UID", state.segmentUid, monospace = true))
            if (state.globalTagsCount > 0) add(InspectorRowItem("Global Tags", "\${state.globalTagsCount} entries", monospace = true))
        }
    }

    val q = searchQuery.trim()

    val filteredContainerRows = remember(containerRows, q) {
        if (q.isEmpty()) containerRows
        else containerRows.filter { it.label.contains(q, true) || it.value.contains(q, true) }
    }
    val filteredTracks = remember(state.tracks, q) {
        if (q.isEmpty()) state.tracks
        else state.tracks.filter { tr ->
            tr.name.contains(q, true) ||
                tr.codec.contains(q, true) ||
                tr.codecId.contains(q, true) ||
                tr.language.contains(q, true) ||
                tr.type.contains(q, true) ||
                (tr.pixelDimensions?.contains(q, true) == true) ||
                (tr.displayDimensions?.contains(q, true) == true) ||
                "#\${tr.sourceTrackId}".contains(q, true)
        }
    }
    val filteredAttachments = remember(state.attachments, q) {
        if (q.isEmpty()) state.attachments
        else state.attachments.filter { att ->
            att.fileName.contains(q, true) ||
                att.contentType.contains(q, true) ||
                att.description.contains(q, true)
        }
    }
    val filteredChapters = remember(state.chapters, q) {
        if (q.isEmpty()) state.chapters
        else state.chapters.filter { ch ->
            ch.title.contains(q, true) ||
                ch.startTime.contains(q, true) ||
                ch.endTime.contains(q, true) ||
                ch.language.contains(q, true)
        }
    }

    val structuredMatchCount = filteredContainerRows.size + filteredTracks.size + filteredAttachments.size + filteredChapters.size

    val rawEbmlText = state.ebmlTreeDump.ifBlank { "No EBML tree data available." }
    val filteredEbmlPair = remember(rawEbmlText, q) {
        if (q.isEmpty()) {
            rawEbmlText.take(18000) to null
        } else {
            val matched = rawEbmlText.lineSequence()
                .filter { it.contains(q, ignoreCase = true) }
                .take(220)
                .toList()
            val body = if (matched.isEmpty()) "No matching EBML elements for \\"\$q\\"." else matched.joinToString("\\n")
            body to "\${matched.size} matches"
        }
    }

    val structuredReportText = remember(containerRows, state.tracks, state.attachments, state.chapters) {
        buildString {
            appendLine("=== Container & Segment ===")
            containerRows.forEach { appendLine("\${it.label}: \${it.value}") }
            appendLine()
            appendLine("=== Media Streams (\${state.tracks.size}) ===")
            state.tracks.forEach { tr ->
                val details = buildList {
                    add(tr.type.uppercase())
                    add(tr.codec)
                    if (tr.codecId.isNotBlank()) add(tr.codecId)
                    add(tr.language.uppercase())
                    tr.pixelDimensions?.let { add(it) }
                    tr.audioChannels?.let { ch ->
                        val hz = tr.audioSamplingFrequency?.let { " \${it / 1000.0}kHz" } ?: ""
                        add("\${ch}ch$hz")
                    }
                    tr.sizeBytes?.let { add(formatBytes(it)) }
                }.joinToString(" · ")
                appendLine("#\${tr.sourceTrackId} \${tr.name.ifBlank { tr.codec }} — $details")
            }
            if (state.attachments.isNotEmpty()) {
                appendLine()
                appendLine("=== Attachments (\${state.attachments.size}) ===")
                state.attachments.forEach { att ->
                    appendLine("\${att.fileName} (\${att.contentType}, \${formatBytes(att.sizeBytes)})")
                }
            }
            if (state.chapters.isNotEmpty()) {
                appendLine()
                appendLine("=== Chapters (\${state.chapters.size}) ===")
                state.chapters.forEachIndexed { idx, ch ->
                    appendLine("\${String.format(Locale.US, "%02d", idx + 1)}. \${ch.title} [\${ch.startTime} → \${ch.endTime}]")
                }
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(scrollState)
            .padding(start = 14.dp, end = 14.dp, top = 8.dp, bottom = bottomNavInset + 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 2x3 Media Spec Grid + Visual Composition Breakdown (Hero Accent Card)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heroAccentCard(shape = CardShape24)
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
                SpecTile(
                    "Chapters",
                    (if (state.chaptersModified) state.chapters.size else maxOf(state.sourceChapterCount, state.chapters.size)).toString(),
                    Modifier.weight(1f)
                )
            }
            ContainerCompositionBar(
                videoBytes = videoBytes,
                audioBytes = audioBytes,
                subtitleBytes = subBytes,
                attachmentBytes = attBytes
            )
        }

        // Optional Advanced Feature: Container Health Audit Card
        if (state.advancedSettings.healthAuditAndChapterToolsEnabled) {
            val sp = ${pkg}.ui.theme.LocalStreamPalette.current
            val auditFindings = remember(state.tracks, state.segmentTitle, state.isMatroskaContainer) {
                buildList<Pair<String, String>> {
                    if (!state.isMatroskaContainer) {
                        add("Non-Matroska Container" to "Remux to MKV to unlock in-place header/chapter patching and stream extraction.")
                    }
                    val defaultAudio = state.tracks.count { it.type == "audio" && it.defaultTrack }
                    if (defaultAudio > 1) {
                        add("Multiple Default Audio Tracks ($defaultAudio)" to "Some players pick unpredictably. Keep only one audio track marked Default.")
                    }
                    val defaultSubs = state.tracks.count { it.type == "subtitles" && it.defaultTrack }
                    if (defaultSubs > 1) {
                        add("Multiple Default Subtitles ($defaultSubs)" to "Keep a single Default subtitle track or mark forced tracks as Forced.")
                    }
                    if (state.isMatroskaContainer && state.tracks.any { it.sizeBytes == null || it.isSizeEstimated }) {
                        add("Missing Track Statistics Tags" to "Run Update Stats in Edit → Headers so Plex/Jellyfin show exact stream bitrates.")
                    }
                    if (state.segmentTitle.isBlank()) {
                        add("Missing Segment Title" to "Set a clean Segment Title in Edit → Headers for better library display.")
                    }
                    val undCount = state.tracks.count { it.language.equals("und", ignoreCase = true) }
                    if (undCount > 0) {
                        add("$undCount Undetermined Language Track\${if (undCount == 1) "" else "s"}" to "Assign ISO 639-2 / BCP 47 language codes so players auto-select preferred streams.")
                    }
                }
            }
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CardShape20)
                    .background(cs.surfaceContainer)
                    .border(
                        1.dp,
                        if (auditFindings.isEmpty()) sp.successFg.copy(alpha = 0.35f) else sp.warningFg.copy(alpha = 0.4f),
                        CardShape20
                    )
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Container Health Audit",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface
                    )
                    MicroChip(
                        label = if (auditFindings.isEmpty()) "ALL OK" else "\${auditFindings.size} NOTICE\${if (auditFindings.size == 1) "" else "S"}",
                        tintBg = if (auditFindings.isEmpty()) sp.successBg else sp.warningBg,
                        tintFg = if (auditFindings.isEmpty()) sp.successFg else sp.warningFg
                    )
                }
                if (auditFindings.isEmpty()) {
                    Text(
                        text = "Track flags, language tags, segment title, and stream statistics all look healthy.",
                        style = MaterialTheme.typography.bodySmall,
                        color = sp.successFg
                    )
                } else {
                    auditFindings.forEach { (title, detail) ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(sp.warningBg)
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.Top
                        ) {
                            Icon(StudioIcons.Warning, null, tint = sp.warningFg, modifier = Modifier.size(14.dp).padding(top = 2.dp))
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text(title, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = sp.warningFg)
                                Text(detail, style = MaterialTheme.typography.bodySmall, color = sp.warningFg.copy(alpha = 0.9f))
                            }
                        }
                    }
                }
            }
        }

        // Connected Morphing ButtonGroup (Structured | EBML Tree) + One-Tap Copy
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            ExpressiveConnectedButtonGroup(
                items = listOf("Structured", "EBML Tree"),
                selectedIndex = if (viewMode == "structured") 0 else 1,
                onSelect = { idx -> viewMode = if (idx == 0) "structured" else "ebml" },
                modifier = Modifier.weight(1f)
            )
            Row(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(if (copiedFeedback) cs.primaryContainer else cs.surfaceContainerHigh)
                    .border(1.dp, cardHairlineColor(), CircleShape)
                    .expressivePressClickable(pressedScale = 0.94f) {
                        val payload = if (viewMode == "structured") structuredReportText else rawEbmlText
                        clipboard.setText(AnnotatedString(payload))
                        copiedFeedback = true
                    }
                    .padding(horizontal = 12.dp, vertical = 8.5.dp),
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
                    fontWeight = FontWeight.Bold,
                    color = if (copiedFeedback) cs.onPrimaryContainer else cs.onSurfaceVariant
                )
            }
        }

        // Material 3 Expressive Instant Search Pill
        ExpressiveSearchPill(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = "Filter codec, language, resolution, tag...",
            matchSummary = if (q.isEmpty()) null else {
                if (viewMode == "structured") "$structuredMatchCount matches" else filteredEbmlPair.second
            }
        )

        if (viewMode == "structured") {
            if (q.isNotEmpty() && structuredMatchCount == 0) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(CardShape20)
                        .background(cs.surfaceContainer)
                        .border(1.dp, cardHairlineColor(), CardShape20)
                        .padding(20.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "No matching container fields or streams for \\"$q\\".",
                        style = MaterialTheme.typography.bodySmall,
                        color = cs.onSurfaceVariant
                    )
                }
            } else {
                // 1. Container & Segment Metadata Stack
                if (filteredContainerRows.isNotEmpty()) {
                    InspectorSectionHeader("Container & Segment", "\${filteredContainerRows.size}")
                    Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                        filteredContainerRows.forEachIndexed { idx, row ->
                            val shape = segmentedItemShape(idx, filteredContainerRows.size, outer = 20.dp, inner = 5.dp)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .background(cs.surfaceContainer)
                                    .border(1.dp, cardHairlineColor(), shape)
                                    .padding(horizontal = 13.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Text(
                                    text = row.label,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = cs.onSurfaceVariant,
                                    modifier = Modifier.width(104.dp),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = row.value,
                                    style = if (row.monospace) {
                                        MaterialTheme.typography.bodySmall.copy(fontFamily = StudioMonoFont)
                                    } else {
                                        MaterialTheme.typography.bodySmall
                                    },
                                    fontWeight = FontWeight.SemiBold,
                                    color = cs.onSurface,
                                    modifier = Modifier.weight(1f),
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }

                // 2. Media Streams Structured Cards
                if (filteredTracks.isNotEmpty()) {
                    InspectorSectionHeader("Media Streams", "\${filteredTracks.size}")
                    Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                        filteredTracks.forEachIndexed { idx, tr ->
                            val shape = segmentedItemShape(idx, filteredTracks.size, outer = 22.dp, inner = 5.dp)
                            val sharePct = if (state.fileSizeBytes > 0L && (tr.sizeBytes ?: 0L) > 0L) {
                                val pct = ((tr.sizeBytes!! * 100.0) / state.fileSizeBytes).coerceIn(0.0, 100.0)
                                if (pct < 1.0) "<1%" else String.format(Locale.US, "%.1f%%", pct)
                            } else null

                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .background(cs.surfaceContainer)
                                    .border(1.dp, cardHairlineColor(), shape)
                                    .padding(13.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    StreamTypeBadge(type = tr.type, size = 34.dp)
                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                                        ) {
                                            Text(
                                                text = tr.name.ifBlank { tr.codec },
                                                style = MaterialTheme.typography.titleMedium,
                                                color = cs.onSurface,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                                modifier = Modifier.weight(1f, fill = false)
                                            )
                                            MicroChip(label = "#\${tr.sourceTrackId}", monospace = true)
                                        }
                                        Text(
                                            text = "\${tr.codec}\${if (tr.codecId.isNotBlank()) " · \${tr.codecId}" else ""}",
                                            style = MaterialTheme.typography.bodySmall,
                                            fontFamily = StudioMonoFont,
                                            color = cs.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }

                                // Track Flags & Language Chips
                                FlowRow(
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                    verticalArrangement = Arrangement.spacedBy(5.dp)
                                ) {
                                    MicroChip(label = tr.type.uppercase(), emphasized = true)
                                    MicroChip(label = tr.language.uppercase(), monospace = true)
                                    if (tr.defaultTrack) MicroChip(label = "DEFAULT", emphasized = true)
                                    if (tr.forcedTrack) MicroChip(label = "FORCED", emphasized = true)
                                    if (tr.hearingImpairedFlag) MicroChip(label = "SDH / HI")
                                    if (tr.commentaryFlag) MicroChip(label = "COMMENTARY")
                                    if (!tr.trackEnabledFlag) MicroChip(label = "DISABLED")
                                }

                                // Structured Technical Fields Grid
                                val techFields = buildList {
                                    tr.pixelDimensions?.takeIf { it.isNotBlank() }?.let { add("Resolution" to it) }
                                    tr.displayDimensions?.takeIf { it.isNotBlank() && it != tr.pixelDimensions }?.let { add("Display" to it) }
                                    tr.audioChannels?.let { add("Channels" to "\${it}ch") }
                                    tr.audioSamplingFrequency?.let { hz ->
                                        val khz = String.format(Locale.US, "%.1f kHz", hz / 1000.0)
                                        add("Sample Rate" to khz)
                                    }
                                    tr.sizeBytes?.let { sz ->
                                        val share = sharePct?.let { " ($it)" } ?: ""
                                        add("Stream Size" to "\${formatBytes(sz)}$share")
                                    }
                                    if (tr.delayMs != 0) add("Delay" to "\${tr.delayMs} ms")
                                    if (tr.stretchFactor.isNotBlank()) add("Stretch" to tr.stretchFactor)
                                    if (tr.compression != "default") add("Compression" to tr.compression)
                                }
                                if (techFields.isNotEmpty()) {
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(cs.surfaceContainerLow)
                                            .border(1.dp, cardHairlineColor(), RoundedCornerShape(12.dp))
                                            .padding(horizontal = 10.dp, vertical = 8.dp),
                                        verticalArrangement = Arrangement.spacedBy(5.dp)
                                    ) {
                                        techFields.forEach { (k, v) ->
                                            Row(
                                                modifier = Modifier.fillMaxWidth(),
                                                horizontalArrangement = Arrangement.SpaceBetween,
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Text(
                                                    text = k,
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = cs.onSurfaceVariant
                                                )
                                                Text(
                                                    text = v,
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontFamily = StudioMonoFont,
                                                    fontWeight = FontWeight.SemiBold,
                                                    color = cs.onSurface
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // 3. Embedded Attachments Structured Stack
                if (filteredAttachments.isNotEmpty()) {
                    InspectorSectionHeader("Embedded Attachments", "\${filteredAttachments.size}")
                    Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                        filteredAttachments.forEachIndexed { idx, att ->
                            val shape = segmentedItemShape(idx, filteredAttachments.size, outer = 20.dp, inner = 5.dp)
                            val isCover = att.fileName.startsWith("cover.", ignoreCase = true)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .background(cs.surfaceContainer)
                                    .border(1.dp, cardHairlineColor(), shape)
                                    .padding(horizontal = 12.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                StreamTypeBadge(type = "attachment", size = 32.dp)
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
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
                                        text = listOfNotNull(
                                            att.contentType.takeIf { it.isNotBlank() },
                                            formatBytes(att.sizeBytes),
                                            att.description.takeIf { it.isNotBlank() }
                                        ).joinToString(" · "),
                                        style = MaterialTheme.typography.bodySmall,
                                        fontFamily = StudioMonoFont,
                                        color = cs.onSurfaceVariant,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }
                    }
                }

                // 4. Chapters Structured Stack
                if (filteredChapters.isNotEmpty()) {
                    InspectorSectionHeader("Chapters", "\${filteredChapters.size}")
                    Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                        filteredChapters.forEachIndexed { idx, ch ->
                            val shape = segmentedItemShape(idx, filteredChapters.size, outer = 20.dp, inner = 5.dp)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .background(cs.surfaceContainer)
                                    .border(1.dp, cardHairlineColor(), shape)
                                    .padding(horizontal = 12.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                MicroChip(
                                    label = String.format(Locale.US, "%02d", idx + 1),
                                    emphasized = true,
                                    monospace = true
                                )
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(
                                        text = ch.title,
                                        style = MaterialTheme.typography.labelLarge,
                                        color = cs.onSurface,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = "\${ch.startTime} → \${ch.endTime}",
                                        style = MaterialTheme.typography.bodySmall,
                                        fontFamily = StudioMonoFont,
                                        color = cs.onSurfaceVariant
                                    )
                                }
                                MicroChip(label = ch.language.uppercase(), monospace = true)
                            }
                        }
                    }
                }
            }
        } else {
            // Raw EBML Element Tree Code Surface
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CardShape20)
                    .background(cs.surfaceContainerLow)
                    .border(1.dp, cardHairlineColor(), CardShape20)
                    .horizontalScroll(rememberScrollState())
                    .padding(14.dp)
            ) {
                Text(
                    text = filteredEbmlPair.first,
                    fontFamily = StudioMonoFont,
                    fontSize = 11.sp,
                    lineHeight = 16.sp,
                    color = cs.onSurface
                )
            }
        }
    }
}

@Composable
private fun InspectorSectionHeader(title: String, countBadge: String) {
    val cs = MaterialTheme.colorScheme
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 2.dp, start = 2.dp, end = 2.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.titleMedium,
            color = cs.onSurface
        )
        MicroChip(label = countBadge, emphasized = true, monospace = true)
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
`;

  const jobQueueScreenKt = `package ${pkg}.ui.screens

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
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ${pkg}.data.model.JobSaveStatus
import ${pkg}.data.model.JobStatus
import ${pkg}.data.model.MkvJobRecord
import ${pkg}.data.model.MkvTool
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalStreamPalette
import ${pkg}.ui.theme.StudioMonoFont
import ${pkg}.viewmodel.MkvStudioUiState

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
    val fireHaptic = rememberStudioHaptic()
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
                    .heroAccentCard(shape = CardShape24)
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(cs.primaryContainer.copy(alpha = 0.65f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(StudioIcons.Clock, null, tint = cs.onPrimaryContainer, modifier = Modifier.size(22.dp))
                }
                Text("No Jobs Yet", style = MaterialTheme.typography.titleLarge, color = cs.onSurface)
                Text(
                    text = "Muxing, extraction, and header patch jobs will appear here with live progress.",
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
                    text = "Job Queue (\${state.jobs.size})",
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
                                fireHaptic(StudioHaptic.TICK)
                                onClearFinished()
                            }
                            .padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                    ) {
                        Icon(StudioIcons.Trash, null, tint = cs.onSurfaceVariant, modifier = Modifier.size(13.dp))
                        Text(
                            text = "Clear Finished ($finishedCount)",
                            style = MaterialTheme.typography.labelMedium,
                            color = cs.onSurfaceVariant
                        )
                    }
                }
            }
        }

        itemsIndexed(
            items = state.jobs,
            key = { _, it -> it.id },
            contentType = { _, _ -> "job_card" }
        ) { idx, job ->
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
    val fireHaptic = rememberStudioHaptic()

    val isRunning = job.status == JobStatus.RUNNING
    val isQueued = job.status == JobStatus.QUEUED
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
            JobSaveStatus.FAILED -> Triple(
                if (job.overwriteOriginal) "Overwrite Failed" else "Save Failed",
                cs.errorContainer,
                cs.onErrorContainer
            )
            else -> Triple("Completed", sp.successBg, sp.successFg)
        }
        JobStatus.FAILED -> Triple("Failed", cs.errorContainer, cs.onErrorContainer)
        JobStatus.CANCELLED -> Triple("Cancelled", cs.surfaceContainerHigh, cs.onSurfaceVariant)
    }

    val liveStageText = when {
        isRunning && job.tool == MkvTool.MKVMERGE -> "Muxing streams... \${job.progress}%"
        isRunning && job.tool == MkvTool.MKVEXTRACT -> "Extracting assets... \${job.progress}%"
        isRunning && job.tool == MkvTool.MKVPROPEDIT -> "Patching Matroska headers..."
        isSaving && job.saveStageLabel.isNotBlank() -> {
            if (job.saveIndeterminate) {
                job.saveStageLabel
            } else {
                val eta = job.saveEtaSeconds?.let { " · ETA \${it}s" } ?: ""
                "\${job.saveStageLabel} · \${job.saveProgress}%$eta"
            }
        }
        isSaving && job.overwriteOriginal -> {
            val eta = job.saveEtaSeconds?.let { " · ETA \${it}s" } ?: ""
            "Overwriting original... \${job.saveProgress}%$eta"
        }
        isSaving -> {
            val eta = job.saveEtaSeconds?.let { " · ETA \${it}s" } ?: ""
            "Saving to device folder... \${job.saveProgress}%$eta"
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
                diff < -1024L * 1024L -> "-\${formatBytes(-diff)} saved"
                diff > 1024L * 1024L -> "+\${formatBytes(diff)}"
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
                        imageVector = StudioIcons.Check,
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
            val waveProgress = when {
                isSaving && job.saveIndeterminate -> null
                isSaving -> job.saveProgress.coerceIn(0, 100) / 100f
                else -> job.progress.coerceIn(0, 100) / 100f
            }
            ExpressiveWavyProgressIndicator(
                progress = waveProgress,
                color = cs.primary,
                trackColor = cs.surfaceContainerHigh
            )
        }

        // Size delta & action row (Command & Logs removed for clean Job Queue cards)
        val hasActionRow = deltaText != null || isRunning || isQueued ||
            (job.status == JobStatus.COMPLETED && !job.outputPath.isNullOrBlank() && job.saveStatus != JobSaveStatus.SAVING) ||
            job.saveStatus == JobSaveStatus.SAVED
        if (hasActionRow) {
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

                Spacer(modifier = Modifier.weight(1f))

                if (isRunning || isQueued) {
                    Row(
                        modifier = Modifier
                            .clip(PillShape12)
                            .background(cs.errorContainer)
                            .clickable {
                                fireHaptic(StudioHaptic.REJECT)
                                onCancel()
                            }
                            .padding(horizontal = 11.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(StudioIcons.Close, null, tint = cs.onErrorContainer, modifier = Modifier.size(14.dp))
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
                                fireHaptic(StudioHaptic.TICK)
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
                        Icon(StudioIcons.Check, null, tint = sp.successFg, modifier = Modifier.size(14.dp))
                        Text(
                            text = if (job.overwriteOriginal) "In-place" else "\${job.savedCount} saved",
                            style = MaterialTheme.typography.labelSmall,
                            color = sp.successFg
                        )
                    }
                }
            }
        }

        if ((job.status == JobStatus.FAILED || job.saveStatus == JobSaveStatus.FAILED) && job.logs.isNotEmpty()) {
            val summaryErr = job.logs.lastOrNull { it.contains("Error", ignoreCase = true) || it.contains("fail", ignoreCase = true) }
                ?: job.logs.last()
            Text(
                text = summaryErr,
                style = MaterialTheme.typography.bodySmall,
                color = cs.error,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}
`;

  return [
    { path: `${base}/MkvStudioApp.kt`, content: appClassKt, language: 'kotlin', category: 'compose-ui', description: 'Application subclass registering foreground notification channel for MKVToolNix jobs' },
    { path: `${base}/ui/theme/Theme.kt`, content: themeKt, language: 'kotlin', category: 'compose-ui', description: 'Material 3 Expressive theme with System/Dark/OLED/Light modes, 5 accent palettes, tabular numbers & semantic stream colors' },
    { path: `${base}/ui/components/StudioIcons.kt`, content: studioIconsKt, language: 'kotlin', category: 'compose-ui', description: 'Lightweight vector stroke icon library for MKV Studio' },
    { path: `${base}/ui/components/StudioComponents.kt`, content: studioComponentsKt, language: 'kotlin', category: 'compose-ui', description: 'Minimal M-Stream logo mark, async cover thumbnail loader, accordions, sticky action bar, micro-chips & inputs' },
    { path: `${base}/MainActivity.kt`, content: mainActivityKt, language: 'kotlin', category: 'compose-ui', description: 'Scroll-aware top bar, Crossfade 5-tab navigation, floating SnackbarHost & Settings sheet with About and Changelog' },
    { path: `${base}/ui/screens/MultiplexerScreen.kt`, content: multiplexerScreenKt, language: 'kotlin', category: 'compose-ui', description: 'Welcome Canvas, compact Media Summary strip, 4-action toolstrip, proportion-bar track cards & collapsible accordions' },
    { path: `${base}/ui/screens/ExtractorScreen.kt`, content: extractorScreenKt, language: 'kotlin', category: 'compose-ui', description: 'Stream & attachment extractor with type filter chips, bold extension badges & sticky action bar' },
    { path: `${base}/ui/screens/HeaderEditorScreen.kt`, content: headerEditorScreenKt, language: 'kotlin', category: 'compose-ui', description: 'In-place mkvpropedit header editor with Edited dirty indicators & accent bars' },
    { path: `${base}/ui/screens/ChapterEditorScreen.kt`, content: chapterEditorScreenKt, language: 'kotlin', category: 'compose-ui', description: 'Visual chapter timeline bar, XML/OGM import & auto-incrementing chapter marker editor' },
    { path: `${base}/ui/screens/InspectorScreen.kt`, content: inspectorScreenKt, language: 'kotlin', category: 'compose-ui', description: '2x3 container spec grid, one-tap Copy & syntax-colored JSON / EBML inspector' },
    { path: `${base}/ui/screens/JobQueueScreen.kt`, content: jobQueueScreenKt, language: 'kotlin', category: 'compose-ui', description: 'Job queue with pulsing live status, elapsed metrics, size deltas, Clear Finished & collapsible logs' },
  ];
}
