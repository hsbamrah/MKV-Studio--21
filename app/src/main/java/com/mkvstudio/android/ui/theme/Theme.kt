package com.mkvstudio.android.ui.theme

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
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mkvstudio.android.R
import com.mkvstudio.android.data.model.AppAccentPalette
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
    primary = Color(0xFFB4C5FF),
    onPrimary = Color(0xFF00297A),
    primaryContainer = Color(0xFF1D43B8),
    onPrimaryContainer = Color(0xFFDCE1FF),
    secondaryContainer = Color(0xFF36415E),
    onSecondaryContainer = Color(0xFFD7E2FF),
    tertiary = Color(0xFFE5B8F4),
    background = Color(0xFF0D1117),
    surface = Color(0xFF0D1117),
    surfaceContainerLow = Color(0xFF131923),
    surfaceContainer = Color(0xFF19212E),
    surfaceContainerHigh = Color(0xFF212B3B),
    surfaceContainerHighest = Color(0xFF2B374B),
    onSurface = Color(0xFFE3E2EC),
    onSurfaceVariant = Color(0xFFC4C6D6),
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
    surfaceContainerLow = Color(0xFFF3F2FC),
    surfaceContainer = Color(0xFFECEBF7),
    surfaceContainerHigh = Color(0xFFE5E4F0),
    onSurface = Color(0xFF1A1B23),
    onSurfaceVariant = Color(0xFF444654),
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
        fontFamily = StudioDisplayFont,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 23.sp,
        lineHeight = 29.sp,
        letterSpacing = (-0.5).sp,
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
    titleLarge = TextStyle(
        fontFamily = StudioDisplayFont,
        fontWeight = FontWeight.Bold,
        fontSize = 17.sp,
        lineHeight = 22.sp,
        letterSpacing = (-0.25).sp,
        fontFeatureSettings = "tnum"
    ),
    titleMedium = TextStyle(
        fontFamily = StudioBodyFont,
        fontWeight = FontWeight.Bold,
        fontSize = 14.sp,
        lineHeight = 19.sp,
        letterSpacing = (-0.12).sp,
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
        accentPalette == AppAccentPalette.AMETHYST -> if (useDark) AmethystDarkColors else AmethystLightColors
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
