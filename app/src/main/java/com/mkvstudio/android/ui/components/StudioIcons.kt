package com.mkvstudio.android.ui.components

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
