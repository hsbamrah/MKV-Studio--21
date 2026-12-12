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
            val channel = NotificationChannel(
                JOBS_CHANNEL_ID,
                getString(R.string.channel_jobs_name),
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = getString(R.string.channel_jobs_desc)
            }
            getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)
        }
    }
}
`;

  const themeKt = `package ${pkg}.ui.theme

import android.os.Build
import androidx.compose.animation.core.FiniteAnimationSpec
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ${pkg}.data.model.AppAccentPalette
import ${pkg}.data.model.AppThemeMode

/**
 * Material 3 Expressive motion physics: spatial springs carry slight playful overshoot,
 * while effects springs (color/opacity) settle crisply with zero bounce.
 */
object ExpressiveMotion {
    fun <T> fastSpatial(): FiniteAnimationSpec<T> = spring(
        dampingRatio = 0.70f,
        stiffness = 720f
    )

    fun <T> defaultSpatial(): FiniteAnimationSpec<T> = spring(
        dampingRatio = 0.78f,
        stiffness = 420f
    )

    fun <T> slowSpatial(): FiniteAnimationSpec<T> = spring(
        dampingRatio = 0.84f,
        stiffness = 240f
    )

    fun <T> defaultEffects(): FiniteAnimationSpec<T> = spring(
        dampingRatio = Spring.DampingRatioNoBouncy,
        stiffness = 900f
    )

    fun <T> fastEffects(): FiniteAnimationSpec<T> = spring(
        dampingRatio = Spring.DampingRatioNoBouncy,
        stiffness = 1400f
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
    surfaceContainerLow = Color(0xFF131923),
    surfaceContainer = Color(0xFF19212E),
    surfaceContainerHigh = Color(0xFF212B3B),
    surfaceContainerHighest = Color(0xFF2B374B),
    onSurface = Color(0xFFE6ECF5),
    onSurfaceVariant = Color(0xFF9BA8BE),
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
    surfaceContainerLow = ${hexToKotlinColor(cobalt.light.surfaceContainerLow)},
    surfaceContainer = ${hexToKotlinColor(cobalt.light.surfaceContainer)},
    surfaceContainerHigh = ${hexToKotlinColor(cobalt.light.surfaceContainerHigh)},
    onSurface = ${hexToKotlinColor(cobalt.light.onSurface)},
    onSurfaceVariant = ${hexToKotlinColor(cobalt.light.onSurfaceVariant)},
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

private val AmberDarkColors = CobaltDarkColors.copy(
    primary = Color(0xFFFFC95C),
    onPrimary = Color(0xFF452B00),
    primaryContainer = Color(0xFF644000),
    onPrimaryContainer = Color(0xFFFFE0A6),
    secondaryContainer = Color(0xFF53452E),
    onSecondaryContainer = Color(0xFFF5E0BB),
    tertiary = Color(0xFF9CD4A3)
)

private val AmberLightColors = CobaltLightColors.copy(
    primary = Color(0xFF8A5A00),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFFFE0A6),
    onPrimaryContainer = Color(0xFF2C1900),
    secondaryContainer = Color(0xFFF2E2C4),
    onSecondaryContainer = Color(0xFF281D0A),
    tertiary = Color(0xFF33683E)
)

private fun ColorScheme.asOled(): ColorScheme = copy(
    background = Color(0xFF000000),
    surface = Color(0xFF000000),
    surfaceContainerLow = Color(0xFF0A0D13),
    surfaceContainer = Color(0xFF111620),
    surfaceContainerHigh = Color(0xFF19202E),
    surfaceContainerHighest = Color(0xFF222B3C),
    outlineVariant = Color(0xFF293448)
)

val ExpressiveShapes = Shapes(
    extraSmall = RoundedCornerShape(10.dp),
    small = RoundedCornerShape(14.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

val ExpressiveTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 25.sp,
        lineHeight = 31.sp,
        letterSpacing = (-0.6).sp,
        fontFeatureSettings = "tnum"
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 22.sp,
        lineHeight = 28.sp,
        letterSpacing = (-0.5).sp,
        fontFeatureSettings = "tnum"
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 18.sp,
        lineHeight = 24.sp,
        letterSpacing = (-0.3).sp,
        fontFeatureSettings = "tnum"
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 14.5.sp,
        lineHeight = 20.sp,
        letterSpacing = (-0.15).sp,
        fontFeatureSettings = "tnum"
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 18.sp,
        fontFeatureSettings = "tnum"
    ),
    bodySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 11.5.sp,
        lineHeight = 16.sp,
        fontFeatureSettings = "tnum"
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 13.sp,
        lineHeight = 17.sp,
        fontFeatureSettings = "tnum"
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.5.sp,
        lineHeight = 15.sp,
        fontFeatureSettings = "tnum"
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 10.sp,
        lineHeight = 13.sp,
        fontFeatureSettings = "tnum"
    )
)

val LocalHapticsEnabled = staticCompositionLocalOf { true }

@Composable
fun MkvStudioTheme(
    themeMode: AppThemeMode = AppThemeMode.SYSTEM,
    accentPalette: AppAccentPalette = AppAccentPalette.COBALT,
    hapticsEnabled: Boolean = true,
    content: @Composable () -> Unit
) {
    val systemDark = isSystemInDarkTheme()
    val useDark = when (themeMode) {
        AppThemeMode.SYSTEM -> systemDark
        AppThemeMode.DARK, AppThemeMode.OLED -> true
        AppThemeMode.LIGHT -> false
    }
    val useOled = themeMode == AppThemeMode.OLED

    val baseScheme = when {
        accentPalette == AppAccentPalette.DYNAMIC && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (useDark) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        accentPalette == AppAccentPalette.EMERALD -> if (useDark) EmeraldDarkColors else EmeraldLightColors
        accentPalette == AppAccentPalette.CRIMSON -> if (useDark) CrimsonDarkColors else CrimsonLightColors
        accentPalette == AppAccentPalette.AMBER -> if (useDark) AmberDarkColors else AmberLightColors
        else -> if (useDark) CobaltDarkColors else CobaltLightColors
    }

    val colorScheme = if (useOled) baseScheme.asOled() else baseScheme
    val streamPalette = if (useDark) DarkStreamPalette else LightStreamPalette

    CompositionLocalProvider(
        LocalStreamPalette provides streamPalette,
        LocalHapticsEnabled provides hapticsEnabled
    ) {
        MaterialTheme(
            colorScheme = colorScheme,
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
import androidx.compose.ui.graphics.vector.PathBuilder
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.unit.dp

/**
 * Lightweight 24dp Lucide-style stroke icons avoiding the 30MB material-icons-extended artifact.
 */
object StudioIcons {

    private fun strokeIcon(name: String, block: PathBuilder.() -> Unit): ImageVector =
        ImageVector.Builder(
            name = name,
            defaultWidth = 24.dp,
            defaultHeight = 24.dp,
            viewportWidth = 24f,
            viewportHeight = 24f
        ).apply {
            path(
                fill = null,
                stroke = SolidColor(Color.White),
                strokeLineWidth = 2f,
                strokeLineCap = StrokeCap.Round,
                strokeLineJoin = StrokeJoin.Round,
                pathBuilder = block
            )
        }.build()

    val FolderOpen: ImageVector by lazy {
        strokeIcon("FolderOpen") {
            moveTo(2f, 19f)
            lineTo(4.4f, 11.4f)
            curveTo(4.7f, 10.5f, 5.5f, 10f, 6.4f, 10f)
            horizontalLineTo(20f)
            curveTo(21.1f, 10f, 21.9f, 11f, 21.6f, 12.1f)
            lineTo(20f, 19f)
            curveTo(19.8f, 19.6f, 19.2f, 20f, 18.5f, 20f)
            horizontalLineTo(3.5f)
            curveTo(2.7f, 20f, 2f, 19.3f, 2f, 18.5f)
            verticalLineTo(6f)
            curveTo(2f, 4.9f, 2.9f, 4f, 4f, 4f)
            horizontalLineTo(9f)
            lineTo(11f, 7f)
            horizontalLineTo(18f)
            curveTo(19.1f, 7f, 20f, 7.9f, 20f, 9f)
        }
    }

    val Layers: ImageVector by lazy {
        strokeIcon("Layers") {
            moveTo(12f, 2f)
            lineTo(2f, 7f)
            lineTo(12f, 12f)
            lineTo(22f, 7f)
            close()
            moveTo(2f, 12f)
            lineTo(12f, 17f)
            lineTo(22f, 12f)
            moveTo(2f, 17f)
            lineTo(12f, 22f)
            lineTo(22f, 17f)
        }
    }

    val Download: ImageVector by lazy {
        strokeIcon("Download") {
            moveTo(12f, 3f)
            verticalLineTo(15f)
            moveTo(7f, 10f)
            lineTo(12f, 15f)
            lineTo(17f, 10f)
            moveTo(4f, 19f)
            horizontalLineTo(20f)
        }
    }

    val Sliders: ImageVector by lazy {
        strokeIcon("Sliders") {
            moveTo(4f, 6f)
            horizontalLineTo(20f)
            moveTo(4f, 12f)
            horizontalLineTo(20f)
            moveTo(4f, 18f)
            horizontalLineTo(20f)
            moveTo(9f, 4f)
            verticalLineTo(8f)
            moveTo(15f, 10f)
            verticalLineTo(14f)
            moveTo(10f, 16f)
            verticalLineTo(20f)
        }
    }

    val Bookmark: ImageVector by lazy {
        strokeIcon("Bookmark") {
            moveTo(6f, 4f)
            curveTo(6f, 3.4f, 6.4f, 3f, 7f, 3f)
            horizontalLineTo(17f)
            curveTo(17.6f, 3f, 18f, 3.4f, 18f, 4f)
            verticalLineTo(21f)
            lineTo(12f, 17f)
            lineTo(6f, 21f)
            close()
        }
    }

    val Database: ImageVector by lazy {
        strokeIcon("Database") {
            moveTo(4f, 6f)
            curveTo(4f, 4.3f, 7.6f, 3f, 12f, 3f)
            curveTo(16.4f, 3f, 20f, 4.3f, 20f, 6f)
            curveTo(20f, 7.7f, 16.4f, 9f, 12f, 9f)
            curveTo(7.6f, 9f, 4f, 7.7f, 4f, 6f)
            moveTo(4f, 6f)
            verticalLineTo(18f)
            curveTo(4f, 19.7f, 7.6f, 21f, 12f, 21f)
            curveTo(16.4f, 21f, 20f, 19.7f, 20f, 18f)
            verticalLineTo(6f)
            moveTo(4f, 12f)
            curveTo(4f, 13.7f, 7.6f, 15f, 12f, 15f)
            curveTo(16.4f, 15f, 20f, 13.7f, 20f, 12f)
        }
    }

    val Clock: ImageVector by lazy {
        strokeIcon("Clock") {
            moveTo(12f, 2f)
            curveTo(17.5f, 2f, 22f, 6.5f, 22f, 12f)
            curveTo(22f, 17.5f, 17.5f, 22f, 12f, 22f)
            curveTo(6.5f, 22f, 2f, 17.5f, 2f, 12f)
            curveTo(2f, 6.5f, 6.5f, 2f, 12f, 2f)
            moveTo(12f, 7f)
            verticalLineTo(12f)
            lineTo(15.5f, 14f)
        }
    }

    val Video: ImageVector by lazy {
        strokeIcon("Video") {
            moveTo(3f, 7f)
            curveTo(3f, 5.9f, 3.9f, 5f, 5f, 5f)
            horizontalLineTo(14f)
            curveTo(15.1f, 5f, 16f, 5.9f, 16f, 7f)
            verticalLineTo(17f)
            curveTo(16f, 18.1f, 15.1f, 19f, 14f, 19f)
            horizontalLineTo(5f)
            curveTo(3.9f, 19f, 3f, 18.1f, 3f, 17f)
            close()
            moveTo(16f, 10f)
            lineTo(21f, 7f)
            verticalLineTo(17f)
            lineTo(16f, 14f)
        }
    }

    val Audio: ImageVector by lazy {
        strokeIcon("Audio") {
            moveTo(9f, 17f)
            verticalLineTo(5f)
            lineTo(20f, 3f)
            verticalLineTo(15f)
            moveTo(9f, 17f)
            curveTo(9f, 18.65f, 7.65f, 20f, 6f, 20f)
            curveTo(4.35f, 20f, 3f, 18.65f, 3f, 17f)
            curveTo(3f, 15.35f, 4.35f, 14f, 6f, 14f)
            curveTo(7.65f, 14f, 9f, 15.35f, 9f, 17f)
            close()
            moveTo(20f, 15f)
            curveTo(20f, 16.65f, 18.65f, 18f, 17f, 18f)
            curveTo(15.35f, 18f, 14f, 16.65f, 14f, 15f)
            curveTo(14f, 13.35f, 15.35f, 12f, 17f, 12f)
            curveTo(18.65f, 12f, 20f, 13.35f, 20f, 15f)
            close()
        }
    }

    val Subtitles: ImageVector by lazy {
        strokeIcon("Subtitles") {
            moveTo(3f, 6f)
            curveTo(3f, 4.9f, 3.9f, 4f, 5f, 4f)
            horizontalLineTo(19f)
            curveTo(20.1f, 4f, 21f, 4.9f, 21f, 6f)
            verticalLineTo(18f)
            curveTo(21f, 19.1f, 20.1f, 20f, 19f, 20f)
            horizontalLineTo(5f)
            curveTo(3.9f, 20f, 3f, 19.1f, 3f, 18f)
            close()
            moveTo(7f, 12f)
            horizontalLineTo(11f)
            moveTo(14f, 12f)
            horizontalLineTo(17f)
            moveTo(7f, 16f)
            horizontalLineTo(15f)
        }
    }

    val Paperclip: ImageVector by lazy {
        strokeIcon("Paperclip") {
            moveTo(21.4f, 11.1f)
            lineTo(12.2f, 20.3f)
            curveTo(9.9f, 22.6f, 6.2f, 22.6f, 3.9f, 20.3f)
            curveTo(1.6f, 18f, 1.6f, 14.3f, 3.9f, 12f)
            lineTo(13.1f, 2.8f)
            curveTo(14.6f, 1.3f, 17f, 1.3f, 18.5f, 2.8f)
            curveTo(20f, 4.3f, 20f, 6.7f, 18.5f, 8.2f)
            lineTo(9.3f, 17.4f)
            curveTo(8.5f, 18.2f, 7.2f, 18.2f, 6.4f, 17.4f)
            curveTo(5.6f, 16.6f, 5.6f, 15.3f, 6.4f, 14.5f)
            lineTo(14.9f, 6f)
        }
    }

    val Zap: ImageVector by lazy {
        strokeIcon("Zap") {
            moveTo(13f, 2f)
            lineTo(4f, 14f)
            horizontalLineTo(12f)
            lineTo(11f, 22f)
            lineTo(20f, 10f)
            horizontalLineTo(12f)
            close()
        }
    }

    val Code: ImageVector by lazy {
        strokeIcon("Code") {
            moveTo(16f, 18f)
            lineTo(22f, 12f)
            lineTo(16f, 6f)
            moveTo(8f, 6f)
            lineTo(2f, 12f)
            lineTo(8f, 18f)
        }
    }

    val ChevronRight: ImageVector by lazy {
        strokeIcon("ChevronRight") {
            moveTo(9f, 6f)
            lineTo(15f, 12f)
            lineTo(9f, 18f)
        }
    }

    val ChevronDown: ImageVector by lazy {
        strokeIcon("ChevronDown") {
            moveTo(6f, 9f)
            lineTo(12f, 15f)
            lineTo(18f, 9f)
        }
    }

    val Upload: ImageVector by lazy {
        strokeIcon("Upload") {
            moveTo(12f, 15f)
            verticalLineTo(3f)
            moveTo(7f, 8f)
            lineTo(12f, 3f)
            lineTo(17f, 8f)
            moveTo(4f, 19f)
            horizontalLineTo(20f)
        }
    }

    val Link: ImageVector by lazy {
        strokeIcon("Link") {
            moveTo(10f, 13f)
            curveTo(11f, 14.3f, 13f, 14.4f, 14.2f, 13.2f)
            lineTo(17.2f, 10.2f)
            curveTo(18.6f, 8.8f, 18.6f, 6.5f, 17.2f, 5.1f)
            curveTo(15.8f, 3.7f, 13.5f, 3.7f, 12.1f, 5.1f)
            lineTo(10.5f, 6.7f)
            moveTo(14f, 11f)
            curveTo(13f, 9.7f, 11f, 9.6f, 9.8f, 10.8f)
            lineTo(6.8f, 13.8f)
            curveTo(5.4f, 15.2f, 5.4f, 17.5f, 6.8f, 18.9f)
            curveTo(8.2f, 20.3f, 10.5f, 20.3f, 11.9f, 18.9f)
            lineTo(13.5f, 17.3f)
        }
    }

    val Info: ImageVector by lazy {
        strokeIcon("Info") {
            moveTo(12f, 2f)
            curveTo(17.5f, 2f, 22f, 6.5f, 22f, 12f)
            curveTo(22f, 17.5f, 17.5f, 22f, 12f, 22f)
            curveTo(6.5f, 22f, 2f, 17.5f, 2f, 12f)
            curveTo(2f, 6.5f, 6.5f, 2f, 12f, 2f)
            moveTo(12f, 16f)
            verticalLineTo(12f)
            moveTo(12f, 8f)
            horizontalLineTo(12.01f)
        }
    }

    val Image: ImageVector by lazy {
        strokeIcon("Image") {
            moveTo(5f, 3f)
            horizontalLineTo(19f)
            curveTo(20.1f, 3f, 21f, 3.9f, 21f, 5f)
            verticalLineTo(19f)
            curveTo(21f, 20.1f, 20.1f, 21f, 19f, 21f)
            horizontalLineTo(5f)
            curveTo(3.9f, 21f, 3f, 20.1f, 3f, 19f)
            verticalLineTo(5f)
            curveTo(3f, 3.9f, 3.9f, 3f, 5f, 3f)
            close()
            moveTo(9f, 9f)
            curveTo(9.55f, 9f, 10f, 8.55f, 10f, 8f)
            curveTo(10f, 7.45f, 9.55f, 7f, 9f, 7f)
            curveTo(8.45f, 7f, 8f, 7.45f, 8f, 8f)
            curveTo(8f, 8.55f, 8.45f, 9f, 9f, 9f)
            close()
            moveTo(21f, 15f)
            lineTo(16f, 10f)
            lineTo(5f, 21f)
        }
    }

    val Settings: ImageVector by lazy {
        strokeIcon("Settings") {
            moveTo(12f, 15f)
            curveTo(13.66f, 15f, 15f, 13.66f, 15f, 12f)
            curveTo(15f, 10.34f, 13.66f, 9f, 12f, 9f)
            curveTo(10.34f, 9f, 9f, 10.34f, 9f, 12f)
            curveTo(9f, 13.66f, 10.34f, 15f, 12f, 15f)
            close()
            moveTo(12f, 3f)
            verticalLineTo(5f)
            moveTo(12f, 19f)
            verticalLineTo(21f)
            moveTo(3f, 12f)
            horizontalLineTo(5f)
            moveTo(19f, 12f)
            horizontalLineTo(21f)
            moveTo(5.64f, 5.64f)
            lineTo(7.05f, 7.05f)
            moveTo(16.95f, 16.95f)
            lineTo(18.36f, 18.36f)
            moveTo(18.36f, 5.64f)
            lineTo(16.95f, 7.05f)
            moveTo(7.05f, 16.95f)
            lineTo(5.64f, 18.36f)
        }
    }

    val Copy: ImageVector by lazy {
        strokeIcon("Copy") {
            moveTo(9f, 9f)
            horizontalLineTo(19f)
            curveTo(20.1f, 9f, 21f, 9.9f, 21f, 11f)
            verticalLineTo(19f)
            curveTo(21f, 20.1f, 20.1f, 21f, 19f, 21f)
            horizontalLineTo(9f)
            curveTo(7.9f, 21f, 7f, 20.1f, 7f, 19f)
            verticalLineTo(11f)
            curveTo(7f, 9.9f, 7.9f, 9f, 9f, 9f)
            close()
            moveTo(5f, 15f)
            horizontalLineTo(4f)
            curveTo(2.9f, 15f, 2f, 14.1f, 2f, 13f)
            verticalLineTo(5f)
            curveTo(2f, 3.9f, 2.9f, 3f, 4f, 3f)
            horizontalLineTo(12f)
            curveTo(13.1f, 3f, 14f, 3.9f, 14f, 5f)
            verticalLineTo(6f)
        }
    }

    val History: ImageVector by lazy {
        strokeIcon("History") {
            moveTo(3f, 12f)
            curveTo(3f, 7.03f, 7.03f, 3f, 12f, 3f)
            curveTo(16.97f, 3f, 21f, 7.03f, 21f, 12f)
            curveTo(21f, 16.97f, 16.97f, 21f, 12f, 21f)
            curveTo(8.7f, 21f, 5.82f, 19.22f, 4.26f, 16.56f)
            moveTo(3f, 7f)
            verticalLineTo(12f)
            horizontalLineTo(8f)
            moveTo(12f, 7f)
            verticalLineTo(12f)
            lineTo(15f, 14f)
        }
    }

    val Terminal: ImageVector by lazy {
        strokeIcon("Terminal") {
            moveTo(4f, 17f)
            lineTo(10f, 11f)
            lineTo(4f, 5f)
            moveTo(12f, 19f)
            horizontalLineTo(20f)
        }
    }

    val Scissors: ImageVector by lazy {
        strokeIcon("Scissors") {
            moveTo(6f, 6f)
            lineTo(18f, 18f)
            moveTo(18f, 6f)
            lineTo(6f, 18f)
            moveTo(4f, 6f)
            horizontalLineTo(8f)
            moveTo(16f, 18f)
            horizontalLineTo(20f)
        }
    }
}
`;

  const studioComponentsKt = `package ${pkg}.ui.components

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
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Search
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
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalHapticsEnabled
import ${pkg}.ui.theme.LocalStreamPalette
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
val ExpressiveDiamondShape: Shape = softBurstShape(lobes = 4, depth = 0.07f)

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
        val radius = w * 0.27f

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
            style = Stroke(width = w * 0.032f)
        )

        val strokeW = w * 0.105f
        val leftX = w * 0.25f
        val rightX = w * 0.75f
        val topY = h * 0.27f
        val botY = h * 0.67f
        val midY = h * 0.50f

        // Minimal geometric M monogram
        val mPath = Path().apply {
            moveTo(leftX, botY)
            lineTo(leftX, topY)
            lineTo(w * 0.50f, midY)
            lineTo(rightX, topY)
            lineTo(rightX, botY)
        }
        drawPath(
            path = mPath,
            color = Color(0xFFF8FAFC),
            style = Stroke(
                width = strokeW,
                cap = StrokeCap.Round,
                join = StrokeJoin.Round
            )
        )

        // Centered accent stream baseline bar
        val barY = h * 0.78f
        drawLine(
            color = accent,
            start = Offset(w * 0.30f, barY),
            end = Offset(w * 0.70f, barY),
            strokeWidth = strokeW * 0.78f,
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
            imageVector = Icons.Rounded.Search,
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
                    fontSize = 12.5.sp,
                    fontFamily = FontFamily.Monospace,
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
                    imageVector = Icons.Rounded.Close,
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
                fontFamily = if (monospace) FontFamily.Monospace else FontFamily.SansSerif,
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
                                    imageVector = Icons.Rounded.Check,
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
                        fontFamily = if (monospace) FontFamily.Monospace else FontFamily.SansSerif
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
                    fontFamily = if (monospace) FontFamily.Monospace else FontFamily.SansSerif,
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
                imageVector = Icons.Rounded.Check,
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
            val formatted = "$prefix\${formatBytes(sizeBytes!!)}"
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
                fontFamily = FontFamily.Monospace,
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
`;

  const mainActivityKt = `package ${pkg}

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
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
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
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import ${pkg}.data.model.AppAccentPalette
import ${pkg}.data.model.AppThemeMode
import ${pkg}.data.model.JobStatus
import ${pkg}.data.model.MkvTool
import ${pkg}.ui.components.*
import ${pkg}.ui.screens.*
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.MkvStudioTheme
import ${pkg}.viewmodel.MkvStudioUiState
import ${pkg}.viewmodel.MkvStudioViewModel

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
                            text = "${config.appName}",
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
                        imageVector = Icons.Rounded.Close,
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
                            AppAccentPalette.COBALT -> Triple(Color(0xFF60A5FA), Color(0xFF1E3A5F), Color(0xFF818CF8))
                            AppAccentPalette.EMERALD -> Triple(Color(0xFF34D399), Color(0xFF14382A), Color(0xFF38BDF8))
                            AppAccentPalette.CRIMSON -> Triple(Color(0xFFFB7185), Color(0xFF471B25), Color(0xFFFBBF24))
                            AppAccentPalette.AMBER -> Triple(Color(0xFFFBBF24), Color(0xFF443112), Color(0xFF34D399))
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
                                            imageVector = Icons.Rounded.Check,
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
                            fontFamily = FontFamily.Monospace,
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
                                    fontFamily = FontFamily.Monospace,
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
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.KeyboardArrowUp
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ${pkg}.data.model.EditableTrack
import ${pkg}.data.model.RecentFileEntry
import ${pkg}.data.model.SplitConfig
import ${pkg}.data.model.SplitMode
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalStreamPalette
import ${pkg}.viewmodel.MkvStudioUiState
import java.util.Locale

private val QUICK_ISO_LANGUAGES = listOf(
    "eng", "jpn", "hin", "tam", "tel", "spa", "fre", "ger", "kor", "und"
)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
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
    onBulkSelectTracks: (String?, Boolean) -> Unit,
    onKeepDefaultTracks: (String?) -> Unit,
    onMeasureTrackSize: (Int) -> Unit,
    onUpdateSplit: (SplitConfig) -> Unit,
    onRefreshStorage: () -> Unit,
    onClearCache: () -> Unit,
    onStartMux: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    val sp = LocalStreamPalette.current
    val haptic = LocalHapticFeedback.current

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

    var editingTrackId by remember { mutableStateOf<Int?>(null) }
    var trackFilter by remember { mutableStateOf<String?>(null) }
    var titleDrawerOpen by remember { mutableStateOf(false) }
    var appendExpanded by remember { mutableStateOf(false) }
    var attachmentsExpanded by remember { mutableStateOf(false) }
    var splittingExpanded by remember { mutableStateOf(false) }
    var storageExpanded by remember { mutableStateOf(false) }

    val selectedCount = state.tracks.count { it.selectedForMux }
    val videoCount = state.tracks.count { it.type == "video" }
    val audioCount = state.tracks.count { it.type == "audio" }
    val subCount = state.tracks.count { it.type == "subtitles" }
    val filteredTracks = remember(state.tracks, trackFilter) {
        if (trackFilter == null) state.tracks else state.tracks.filter { it.type == trackFilter }
    }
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
    val videoBytes = remember(state.tracks) { state.tracks.filter { it.type == "video" }.sumOf { it.sizeBytes ?: 0L } }
    val audioBytes = remember(state.tracks) { state.tracks.filter { it.type == "audio" }.sumOf { it.sizeBytes ?: 0L } }
    val subBytes = remember(state.tracks) { state.tracks.filter { it.type == "subtitles" }.sumOf { it.sizeBytes ?: 0L } }
    val attBytes = remember(state.attachments) { state.attachments.sumOf { it.sizeBytes } }

    Column(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 8.dp, bottom = 14.dp),
            verticalArrangement = Arrangement.spacedBy(0.dp)
        ) {
            // 1. Expressive Media Summary Hero Card with Cover-Art Ambient Glow & Composition Bar
            item(key = "media_summary_strip") {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(CardShape24)
                        .background(cs.surfaceContainer)
                        .then(
                            if (coverAmbient != null) {
                                Modifier.background(
                                    Brush.radialGradient(
                                        colors = listOf(
                                            coverAmbient.copy(alpha = if (sp.isDark) 0.26f else 0.16f),
                                            Color.Transparent
                                        ),
                                        center = Offset(110f, 95f),
                                        radius = 620f
                                    )
                                )
                            } else Modifier
                        )
                        .border(
                            1.dp,
                            coverAmbient?.copy(alpha = 0.34f) ?: cardHairlineColor(),
                            CardShape24
                        )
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
                            IconButton(
                                onClick = {
                                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                    onClearInput()
                                },
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(CircleShape)
                                    .background(cs.errorContainer.copy(alpha = 0.72f))
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Close,
                                    contentDescription = "Remove input",
                                    tint = cs.onErrorContainer,
                                    modifier = Modifier.size(16.dp)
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

                        // Compact inline Overwrite + Title/Filename toggle row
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
                                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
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
                                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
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
                            enter = expandVertically(ExpressiveMotion.defaultSpatial()) + fadeIn(ExpressiveMotion.defaultEffects()),
                            exit = shrinkVertically(ExpressiveMotion.defaultSpatial()) + fadeOut(ExpressiveMotion.fastEffects())
                        ) {
                            Column(
                                modifier = Modifier.fillMaxWidth(),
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

            // 2. Material 3 Expressive Floating Pill Action Toolbar (+ expandable FAB-style More menu)
            item(key = "toolstrip") {
                var moreActionsOpen by remember { mutableStateOf(false) }
                val fireHaptic = rememberExpressiveHaptic()
                val moreAngle by animateFloatAsState(
                    targetValue = if (moreActionsOpen) 45f else 0f,
                    animationSpec = ExpressiveMotion.fastSpatial(),
                    label = "MoreAngle"
                )
                val moreRadius by animateDpAsState(
                    targetValue = if (moreActionsOpen) 20.dp else 12.dp,
                    animationSpec = ExpressiveMotion.fastSpatial(),
                    label = "MoreRadius"
                )

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(CircleShape)
                            .background(cs.surfaceContainer)
                            .border(1.dp, cardHairlineColor(), CircleShape)
                            .padding(horizontal = 5.dp, vertical = 5.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically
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
                        // Expressive squircle-to-circle morphing + More toggle
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(RoundedCornerShape(moreRadius))
                                .background(if (moreActionsOpen) cs.primary else cs.primaryContainer)
                                .clickable {
                                    fireHaptic()
                                    moreActionsOpen = !moreActionsOpen
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Add,
                                contentDescription = "More actions",
                                tint = if (moreActionsOpen) cs.onPrimary else cs.onPrimaryContainer,
                                modifier = Modifier
                                    .size(18.dp)
                                    .rotate(moreAngle)
                            )
                        }
                    }

                    AnimatedVisibility(
                        visible = moreActionsOpen,
                        enter = expandVertically(ExpressiveMotion.fastSpatial()) + fadeIn(ExpressiveMotion.fastEffects()),
                        exit = shrinkVertically(ExpressiveMotion.fastSpatial()) + fadeOut(ExpressiveMotion.fastEffects())
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Row(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(CircleShape)
                                    .background(cs.primaryContainer)
                                    .clickable {
                                        fireHaptic()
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
                                        fireHaptic()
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
                                text = "$selectedCount of \${state.tracks.size} selected · Tap track to edit",
                                style = MaterialTheme.typography.bodySmall,
                                color = cs.onSurfaceVariant
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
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
                            }
                        }
                    }
                }
            }

            // 4. Android 16 Segmented Card Stack of Tracks
            itemsIndexed(
                items = filteredTracks,
                key = { _, track -> "mux_track_\${track.id}" }
            ) { idx, track ->
                val fullIdx = state.tracks.indexOfFirst { it.id == track.id }
                val totalRefBytes = state.fileSizeBytes.coerceAtLeast(
                    state.tracks.sumOf { it.sizeBytes ?: 0L }
                )
                val proportion = if (track.sizeBytes != null && track.sizeBytes > 0L && totalRefBytes > 0L) {
                    (track.sizeBytes.toFloat() / totalRefBytes.toFloat()).coerceIn(0.015f, 1f)
                } else 0f
                val cardShape = segmentedItemShape(idx, filteredTracks.size, outer = 22.dp, inner = 5.dp)

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = if (idx == 0) 0.dp else 2.5.dp)
                        .alpha(if (track.selectedForMux) 1f else 0.56f)
                        .clip(cardShape)
                        .background(cs.surfaceContainer)
                        .border(1.dp, cardHairlineColor(), cardShape)
                        .clickable { editingTrackId = track.id }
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
                                MicroChip(label = track.codec.take(18), monospace = true)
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

                        // Compact reorder pill + remove for external tracks
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(2.dp)
                        ) {
                            Column(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(cs.surfaceContainerHigh)
                                    .border(1.dp, cardHairlineColor(), RoundedCornerShape(8.dp)),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(width = 24.dp, height = 20.dp)
                                        .clickable(enabled = fullIdx > 0) {
                                            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                            onMoveTrack(track.id, -1)
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.KeyboardArrowUp,
                                        contentDescription = "Move up",
                                        tint = if (fullIdx > 0) cs.onSurfaceVariant else cs.outlineVariant.copy(alpha = 0.4f),
                                        modifier = Modifier.size(15.dp)
                                    )
                                }
                                Box(
                                    modifier = Modifier
                                        .size(width = 24.dp, height = 20.dp)
                                        .clickable(enabled = fullIdx >= 0 && fullIdx < state.tracks.lastIndex) {
                                            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                            onMoveTrack(track.id, 1)
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.KeyboardArrowDown,
                                        contentDescription = "Move down",
                                        tint = if (fullIdx >= 0 && fullIdx < state.tracks.lastIndex) cs.onSurfaceVariant else cs.outlineVariant.copy(alpha = 0.4f),
                                        modifier = Modifier.size(15.dp)
                                    )
                                }
                            }
                            if (track.isExternal) {
                                Box(
                                    modifier = Modifier
                                        .size(22.dp)
                                        .clip(CircleShape)
                                        .clickable { onRemoveTrack(track.id) },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Delete,
                                        contentDescription = "Remove external track",
                                        tint = cs.error,
                                        modifier = Modifier.size(13.dp)
                                    )
                                }
                            }
                        }
                    }

                    // 2.5dp visual size proportion bar along bottom edge
                    if (proportion > 0f) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(2.5.dp)
                                .background(cs.surfaceContainerLow)
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxHeight()
                                    .fillMaxWidth(proportion)
                                    .background(streamAccentColor(track.type).copy(alpha = 0.85f))
                            )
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
                            Icon(Icons.Rounded.Add, null, tint = cs.onSecondaryContainer, modifier = Modifier.size(14.dp))
                            Text("Append", style = MaterialTheme.typography.labelMedium, color = cs.onSecondaryContainer)
                        }
                    }
                    if (state.appendedFiles.isNotEmpty()) {
                        Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                            state.appendedFiles.forEachIndexed { idx, part ->
                                val shape = segmentedItemShape(idx, state.appendedFiles.size, outer = 16.dp, inner = 4.dp)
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
                                    IconButton(
                                        onClick = { onMoveAppendedFile(idx, -1) },
                                        enabled = idx > 0,
                                        modifier = Modifier.size(26.dp)
                                    ) {
                                        Icon(Icons.Rounded.KeyboardArrowUp, "Up", tint = cs.onSurfaceVariant, modifier = Modifier.size(16.dp))
                                    }
                                    IconButton(
                                        onClick = { onMoveAppendedFile(idx, 1) },
                                        enabled = idx < state.appendedFiles.lastIndex,
                                        modifier = Modifier.size(26.dp)
                                    ) {
                                        Icon(Icons.Rounded.KeyboardArrowDown, "Down", tint = cs.onSurfaceVariant, modifier = Modifier.size(16.dp))
                                    }
                                    IconButton(
                                        onClick = { onRemoveAppendedFile(part.id) },
                                        modifier = Modifier.size(26.dp)
                                    ) {
                                        Icon(Icons.Rounded.Delete, "Remove", tint = cs.error, modifier = Modifier.size(15.dp))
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
                                    Icon(Icons.Rounded.Add, null, tint = cs.onSecondaryContainer, modifier = Modifier.size(14.dp))
                                    Text("+ File", style = MaterialTheme.typography.labelMedium, color = cs.onSecondaryContainer)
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
                                        IconButton(
                                            onClick = { onRemoveAttachment(att.id) },
                                            modifier = Modifier.size(26.dp)
                                        ) {
                                            Icon(Icons.Rounded.Delete, "Remove", tint = cs.error, modifier = Modifier.size(15.dp))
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
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        SplitMode.entries.forEach { mode ->
                            TonalTogglePill(
                                label = mode.label,
                                selected = state.splitConfig.mode == mode,
                                onClick = {
                                    val defaultVal = when (mode) {
                                        SplitMode.SIZE -> "4000M"
                                        SplitMode.DURATION -> "00:30:00"
                                        SplitMode.TIMESTAMPS -> "00:15:00,00:45:00"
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
                            IconButton(
                                onClick = onRefreshStorage,
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(CircleShape)
                                    .background(cs.surfaceContainerHigh)
                            ) {
                                Icon(Icons.Rounded.Refresh, "Refresh", tint = cs.onSurfaceVariant, modifier = Modifier.size(16.dp))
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
                            Icon(Icons.Rounded.Warning, null, tint = cs.onErrorContainer, modifier = Modifier.size(16.dp))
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

        // Floating Action Dock with Material 3 Expressive SplitButton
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

        StickyActionBar(
            summaryTitle = muxSummaryTitle,
            summarySubtitle = muxSummarySub,
            buttonLabel = muxBtnLabel,
            buttonIcon = Icons.Rounded.PlayArrow,
            enabled = hasInputLoaded && selectedCount > 0 && !lowSpaceWarning,
            isError = lowSpaceWarning,
            bottomClearance = bottomNavInset,
            splitMenuItems = listOf(
                SplitMenuOption(
                    label = "Overwrite Original MKV",
                    subtitle = if (canOverwrite) "Replace source file in-place" else "Requires MKV without splitting",
                    selected = effectiveOverwrite,
                    enabled = canOverwrite,
                    onClick = { onToggleOverwriteOriginal(true) }
                ),
                SplitMenuOption(
                    label = "Save as New MKV File",
                    subtitle = state.outputFileName,
                    selected = !effectiveOverwrite,
                    enabled = true,
                    onClick = { onToggleOverwriteOriginal(false) }
                ),
                SplitMenuOption(
                    label = "Configure Output Splitting",
                    subtitle = if (isSplitActive) "Active: \${state.splitConfig.mode.label}" else "Currently off",
                    selected = isSplitActive,
                    enabled = true,
                    onClick = { splittingExpanded = true }
                )
            ),
            onClick = onStartMux
        )
    }

    // Track Properties Editor Bottom Sheet with Quick ISO Language Chips
    val trackToEdit = editingTrackId?.let { id -> state.tracks.firstOrNull { it.id == id } }
    if (trackToEdit != null) {
        ModalBottomSheet(
            onDismissRequest = { editingTrackId = null },
            containerColor = cs.surfaceContainerLow,
            shape = RoundedCornerShape(topStart = 26.dp, topEnd = 26.dp)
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
                    IconButton(onClick = { editingTrackId = null }, modifier = Modifier.size(32.dp)) {
                        Icon(Icons.Rounded.Close, "Close", tint = cs.onSurfaceVariant, modifier = Modifier.size(18.dp))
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
                    StudioTextField(
                        value = trackToEdit.language,
                        onValueChange = { v -> onUpdateTrack(trackToEdit.id) { it.copy(language = v) } },
                        label = "Language Code",
                        placeholder = "eng / jpn / hin",
                        monospace = true,
                        modifier = Modifier.weight(1f)
                    )
                    StudioTextField(
                        value = trackToEdit.delayMs.toString(),
                        onValueChange = { v ->
                            val parsed = v.toIntOrNull() ?: 0
                            onUpdateTrack(trackToEdit.id) { it.copy(delayMs = parsed) }
                        },
                        label = "Delay (ms)",
                        placeholder = "0",
                        monospace = true,
                        numeric = true,
                        modifier = Modifier.weight(1f)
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
    val fireHaptic = rememberExpressiveHaptic()
    Row(
        modifier = modifier
            .clip(CircleShape)
            .background(cs.surfaceContainerLow)
            .clickable {
                fireHaptic()
                onClick()
            }
            .padding(vertical = 9.dp, horizontal = 6.dp),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = tint,
            modifier = Modifier.size(14.dp)
        )
        Spacer(modifier = Modifier.width(4.dp))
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
    val fireHaptic = rememberExpressiveHaptic()
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(start = 18.dp, end = 18.dp, top = 20.dp, bottom = bottomNavInset + 22.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Spacer(modifier = Modifier.height(6.dp))

        // Hero Open Card with rotating M3 Expressive SoftBurst Halo
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(CardShape24)
                .background(cs.surfaceContainer)
                .border(1.dp, cardHairlineColor(), CardShape24)
                .padding(horizontal = 22.dp, vertical = 28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            ExpressiveSoftBurstBadge(
                containerColor = cs.primaryContainer.copy(alpha = 0.55f),
                contentColor = cs.primary,
                size = 84.dp,
                rotateSlowly = true
            ) {
                StudioLogoMark(size = 52.dp)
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

            Spacer(modifier = Modifier.height(4.dp))

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(CircleShape)
                    .background(cs.primary)
                    .clickable {
                        fireHaptic()
                        onOpenFile()
                    }
                    .padding(vertical = 14.dp),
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
                                .clickable {
                                    fireHaptic()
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
                            IconButton(
                                onClick = { onRemoveRecent(entry.uriString) },
                                modifier = Modifier.size(28.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Close,
                                    contentDescription = "Remove from recents",
                                    tint = cs.onSurfaceVariant,
                                    modifier = Modifier.size(14.dp)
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
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import ${pkg}.core.engine.MkvCommandBuilder
import ${pkg}.ui.components.*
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

    Column(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 8.dp, bottom = 14.dp),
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

            itemsIndexed(items = visibleTracks, key = { _, it -> "ext_track_\${it.id}" }) { idx, track ->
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
                            fontFamily = FontFamily.Monospace,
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
                itemsIndexed(items = internalAttachments, key = { _, it -> "ext_att_\${it.id}" }) { idx, att ->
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

        StickyActionBar(
            summaryTitle = "$totalSelected asset\${if (totalSelected == 1) "" else "s"} selected",
            summarySubtitle = if (state.isMatroskaContainer) "Demux with mkvextract" else "Requires Matroska container",
            buttonLabel = "Extract Selected",
            buttonIcon = StudioIcons.Download,
            enabled = state.isMatroskaContainer && totalSelected > 0,
            bottomClearance = bottomNavInset,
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
                .clip(CardShape24)
                .background(cs.surfaceContainer)
                .border(1.dp, cardHairlineColor(), CardShape24)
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

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import ${pkg}.data.model.EditableTrack
import ${pkg}.ui.components.*
import ${pkg}.viewmodel.MkvStudioUiState

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun HeaderEditorScreen(
    state: MkvStudioUiState,
    listState: LazyListState,
    bottomNavInset: Dp = 0.dp,
    onOpenFile: () -> Unit,
    onTitleChange: (String) -> Unit,
    onDateChange: (String) -> Unit,
    onToggleOverwriteOriginal: (Boolean) -> Unit,
    onUpdateTrack: (Int, (EditableTrack) -> EditableTrack) -> Unit,
    onToggleDeleteAttachment: (Int) -> Unit,
    onToggleRemoveChapters: () -> Unit,
    onToggleRemoveTags: () -> Unit,
    onApplyInPlace: () -> Unit
) {
    val cs = MaterialTheme.colorScheme
    if (state.activeFilePath == null) {
        EmptyToolPlaceholder(
            icon = StudioIcons.Sliders,
            title = "In-Place Header Editor",
            subtitle = "Instant mkvpropedit patching for segment title, date, track languages, and flags without remuxing.",
            onOpenFile = onOpenFile
        )
        return
    }

    val internalTracks = remember(state.tracks) { state.tracks.filterNot { it.isExternal } }
    val internalAttachments = remember(state.attachments) { state.attachments.filterNot { it.isExternal } }

    val segmentDirty = state.segmentTitle != state.originalSegmentTitle || state.dateUtc != state.originalDateUtc
    val dirtyTrackIds = remember(internalTracks, state.originalTrackHeaders) {
        internalTracks.filter { tr ->
            val orig = state.originalTrackHeaders[tr.id] ?: return@filter false
            tr.name != orig.name ||
                tr.language != orig.language ||
                tr.defaultTrack != orig.defaultTrack ||
                tr.forcedTrack != orig.forcedTrack ||
                tr.commentaryFlag != orig.commentaryFlag ||
                tr.hearingImpairedFlag != orig.hearingImpairedFlag
        }.map { it.id }.toSet()
    }
    val cleanupCount = state.deleteAttachmentIds.size +
        (if (state.removeChaptersOnPropEdit) 1 else 0) +
        (if (state.removeTagsOnPropEdit) 1 else 0)
    val totalEdits = (if (segmentDirty) 1 else 0) + dirtyTrackIds.size + cleanupCount

    val canOverwrite = state.isMatroskaContainer &&
        (state.isDirectFilePath || !state.activeFileUri.isNullOrBlank())
    val effectiveOverwrite = state.overwriteOriginal && canOverwrite

    Column(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            state = listState,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 4.dp, bottom = 14.dp),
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

            // Overwrite toggle card
            item(key = "hdr_overwrite") {
                OverwriteOriginalRow(
                    checked = state.overwriteOriginal,
                    enabled = canOverwrite,
                    subtitle = if (effectiveOverwrite) {
                        "Patches original MKV directly without creating a second copy."
                    } else {
                        "Writes edited headers into a new copy in output storage."
                    },
                    onCheckedChange = onToggleOverwriteOriginal,
                    modifier = Modifier.padding(bottom = 10.dp)
                )
            }

            // Segment Information with Dirty Accent Bar
            item(key = "hdr_segment") {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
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
                                text = "Segment Information",
                                style = MaterialTheme.typography.titleMedium,
                                color = cs.onSurface
                            )
                            if (segmentDirty) {
                                MicroChip(label = "EDITED", emphasized = true)
                            }
                        }
                        StudioTextField(
                            value = state.segmentTitle,
                            onValueChange = onTitleChange,
                            label = "Segment Title",
                            placeholder = "Title stored in SegmentInfo"
                        )
                        StudioTextField(
                            value = state.dateUtc,
                            onValueChange = onDateChange,
                            label = "Date (ISO-8601 UTC)",
                            placeholder = "YYYY-MM-DDTHH:MM:SSZ",
                            monospace = true
                        )
                    }
                }
            }

            // Android 16 Segmented Stack of Track Header Cards
            itemsIndexed(items = internalTracks, key = { _, it -> "hdr_track_\${it.id}" }) { idx, track ->
                val isDirty = track.id in dirtyTrackIds
                val shape = segmentedItemShape(idx, internalTracks.size, outer = 22.dp, inner = 5.dp)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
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

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            StudioTextField(
                                value = track.name,
                                onValueChange = { v -> onUpdateTrack(track.id) { it.copy(name = v) } },
                                label = "Track Name",
                                placeholder = "Track title",
                                modifier = Modifier.weight(1.7f)
                            )
                            StudioTextField(
                                value = track.language,
                                onValueChange = { v -> onUpdateTrack(track.id) { it.copy(language = v) } },
                                label = "Lang",
                                placeholder = "eng",
                                monospace = true,
                                modifier = Modifier.weight(0.8f)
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
                                label = "SDH / HI",
                                selected = track.hearingImpairedFlag,
                                onClick = { onUpdateTrack(track.id) { it.copy(hearingImpairedFlag = !it.hearingImpairedFlag) } }
                            )
                            TonalTogglePill(
                                label = "Commentary",
                                selected = track.commentaryFlag,
                                onClick = { onUpdateTrack(track.id) { it.copy(commentaryFlag = !it.commentaryFlag) } }
                            )
                        }
                    }
                }
            }

            // Cleanup options (attachments / tags / chapters)
            item(key = "hdr_cleanup") {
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
                    Text(
                        text = "Strip Metadata & Attachments",
                        style = MaterialTheme.typography.titleMedium,
                        color = cs.onSurface
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TonalTogglePill(
                            label = "Remove Tags",
                            selected = state.removeTagsOnPropEdit,
                            onClick = onToggleRemoveTags,
                            modifier = Modifier.weight(1f)
                        )
                        TonalTogglePill(
                            label = "Remove Chapters",
                            selected = state.removeChaptersOnPropEdit,
                            onClick = onToggleRemoveChapters,
                            modifier = Modifier.weight(1f)
                        )
                    }
                    if (internalAttachments.isNotEmpty()) {
                        Text(
                            text = "Mark attachments for deletion:",
                            style = MaterialTheme.typography.bodySmall,
                            color = cs.onSurfaceVariant
                        )
                        Column(verticalArrangement = Arrangement.spacedBy(2.5.dp)) {
                            internalAttachments.forEachIndexed { idx, att ->
                                val marked = att.id in state.deleteAttachmentIds
                                val shape = segmentedItemShape(idx, internalAttachments.size, outer = 16.dp, inner = 4.dp)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(shape)
                                        .background(if (marked) cs.errorContainer.copy(alpha = 0.5f) else cs.surfaceContainerLow)
                                        .border(1.dp, cardHairlineColor(), shape)
                                        .clickable { onToggleDeleteAttachment(att.id) }
                                        .padding(horizontal = 10.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    ExpressiveCheckBox(
                                        checked = marked,
                                        onCheckedChange = { onToggleDeleteAttachment(att.id) }
                                    )
                                    Text(
                                        text = att.fileName,
                                        style = MaterialTheme.typography.bodySmall,
                                        fontWeight = if (marked) FontWeight.Bold else FontWeight.Normal,
                                        color = if (marked) cs.onErrorContainer else cs.onSurface,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.weight(1f)
                                    )
                                    if (marked) MicroChip(label = "DELETE", tintBg = cs.error, tintFg = cs.onError)
                                }
                            }
                        }
                    }
                }
            }
        }

        StickyActionBar(
            summaryTitle = if (totalEdits > 0) "$totalEdits pending change\${if (totalEdits == 1) "" else "s"}" else "No unsaved changes",
            summarySubtitle = if (effectiveOverwrite) "Instant in-place mkvpropedit" else "Writes to a new MKV copy",
            buttonLabel = if (effectiveOverwrite) "Overwrite Headers" else "Save Copy",
            buttonIcon = StudioIcons.Zap,
            enabled = state.isMatroskaContainer,
            bottomClearance = bottomNavInset,
            splitMenuItems = listOf(
                SplitMenuOption(
                    label = "Overwrite Original MKV",
                    subtitle = "Instant in-place header patch",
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
            onClick = onApplyInPlace
        )
    }
}
`;

  const chapterEditorScreenKt = `package ${pkg}.ui.screens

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
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalStreamPalette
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

    var newTitle by remember(state.chapters.size) { mutableStateOf("Chapter \${state.chapters.size + 1}") }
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
                                text = "\${state.chapters.size} markers · \${formatDuration(timelineTotalSec)}",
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
                                            text = "\${ch.startTime} → \${ch.endTime}",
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
                key = { _, ch -> "chapter_\${ch.uid}" }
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
            summaryTitle = "\${state.chapters.size} chapter\${if (state.chapters.size == 1) "" else "s"}",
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
`;

  const inspectorScreenKt = `package ${pkg}.ui.screens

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
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.LocalStreamPalette
import ${pkg}.viewmodel.MkvStudioUiState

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
            val body = if (matched.isEmpty()) "No matching lines for \\\"\$q\\\"." else matched.joinToString("\\n")
            body to "\${matched.size} matches"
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

    val tokenRegex = Regex("""("([^"\\\\]|\\\\.)*"\\s*:)|("([^"\\\\]|\\\\.)*")|(-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)|(\\btrue\\b|\\bfalse\\b|\\bnull\\b)""")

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
import ${pkg}.data.model.JobSaveStatus
import ${pkg}.data.model.JobStatus
import ${pkg}.data.model.MkvJobRecord
import ${pkg}.data.model.MkvTool
import ${pkg}.ui.components.*
import ${pkg}.ui.theme.ExpressiveMotion
import ${pkg}.ui.theme.LocalStreamPalette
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
        isRunning && job.tool == MkvTool.MKVMERGE -> "Muxing streams... \${job.progress}%"
        isRunning && job.tool == MkvTool.MKVEXTRACT -> "Extracting assets... \${job.progress}%"
        isRunning && job.tool == MkvTool.MKVPROPEDIT -> "Patching Matroska headers..."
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
                        text = if (job.overwriteOriginal) "In-place" else "\${job.savedCount} saved",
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
                        text = job.logs.takeLast(14).joinToString("\\n"),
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
