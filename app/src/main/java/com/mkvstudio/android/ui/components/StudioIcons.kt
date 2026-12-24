package com.mkvstudio.android.ui.components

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
