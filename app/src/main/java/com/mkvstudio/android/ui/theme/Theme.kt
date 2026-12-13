package com.mkvstudio.android.ui.theme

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
import com.mkvstudio.android.R
import com.mkvstudio.android.data.model.AppAccentPalette
import com.mkvstudio.android.data.model.AppContrastLevel
import com.mkvstudio.android.data.model.AppThemeMode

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
    primary = Color(0xFFB4C5FF),
    onPrimary = Color(0xFF00297A),
    primaryContainer = Color(0xFF1D43B8),
    onPrimaryContainer = Color(0xFFDCE1FF),
    secondaryContainer = Color(0xFF36415E),
    onSecondaryContainer = Color(0xFFD7E2FF),
    tertiary = Color(0xFFE5B8F4),
    background = Color(0xFF0D1117),
    surface = Color(0xFF0D1117),
    surfaceContainerLowest = Color(0xFF080B10),
    surfaceContainerLow = Color(0xFF131923),
    surfaceContainer = Color(0xFF19212E),
    surfaceContainerHigh = Color(0xFF212B3B),
    surfaceContainerHighest = Color(0xFF2B374B),
    onSurface = Color(0xFFE3E2EC),
    onSurfaceVariant = Color(0xFFC4C6D6),
    outline = Color(0xFF536480),
    outlineVariant = Color(0xFF334157),
    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005),
    errorContainer = Color(0xFF93000A),
    onErrorContainer = Color(0xFFFFDAD6)
)

private val CobaltLightColors = lightColorScheme(
    primary = Color(0xFF254EDB),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFDCE1FF),
    onPrimaryContainer = Color(0xFF00164F),
    secondaryContainer = Color(0xFFDCE2F9),
    onSecondaryContainer = Color(0xFF131C32),
    tertiary = Color(0xFF784A8B),
    background = Color(0xFFFAF8FF),
    surface = Color(0xFFFAF8FF),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFF3F2FC),
    surfaceContainer = Color(0xFFECEBF7),
    surfaceContainerHigh = Color(0xFFE5E4F0),
    surfaceContainerHighest = Color(0xFFDDDCED),
    onSurface = Color(0xFF1A1B23),
    onSurfaceVariant = Color(0xFF444654),
    outline = Color(0xFF747688),
    outlineVariant = Color(0xFFC5C6D4),
    error = Color(0xFFBA1A1A),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFFDAD6),
    onErrorContainer = Color(0xFF410002)
)

private val EmeraldDarkColors = CobaltDarkColors.copy(
    primary = Color(0xFF7EDAB9),
    onPrimary = Color(0xFF003828),
    primaryContainer = Color(0xFF00513C),
    onPrimaryContainer = Color(0xFF9AF7D5),
    secondaryContainer = Color(0xFF314C42),
    onSecondaryContainer = Color(0xFFCEE9DC),
    tertiary = Color(0xFFA7CBE3)
)

private val EmeraldLightColors = CobaltLightColors.copy(
    primary = Color(0xFF006B50),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFF9AF7D5),
    onPrimaryContainer = Color(0xFF002116),
    secondaryContainer = Color(0xFFCFE9DC),
    onSecondaryContainer = Color(0xFF092018),
    tertiary = Color(0xFF3F6377)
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
    primary = Color(0xFFDCB8FF),
    onPrimary = Color(0xFF45127B),
    primaryContainer = Color(0xFF5D2F93),
    onPrimaryContainer = Color(0xFFF0DBFF),
    secondaryContainer = Color(0xFF4C4159),
    onSecondaryContainer = Color(0xFFEBDDF7),
    tertiary = Color(0xFFF3B7C3)
)

private val AmethystLightColors = CobaltLightColors.copy(
    primary = Color(0xFF7546AC),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFF0DBFF),
    onPrimaryContainer = Color(0xFF2A0054),
    secondaryContainer = Color(0xFFEBDDF7),
    onSecondaryContainer = Color(0xFF20182A),
    tertiary = Color(0xFF80515C)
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
