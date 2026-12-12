package com.mkvstudio.android.service

import android.app.Notification
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.mkvstudio.android.MkvStudioApp
import com.mkvstudio.android.R

/**
 * Foreground Service keeping long-running 4K Matroska muxing and extraction jobs
 * alive when the user switches apps or turns off the screen.
 */
class MkvJobService : Service() {

    companion object {
        const val ACTION_START = "com.mkvstudio.android.action.START_JOB"
        const val ACTION_UPDATE = "com.mkvstudio.android.action.UPDATE_JOB"
        const val ACTION_STOP = "com.mkvstudio.android.action.STOP_JOB"
        const val EXTRA_TITLE = "extra_title"
        const val EXTRA_PROGRESS = "extra_progress"
        const val NOTIFICATION_ID = 4401
    }

    private var isForeground = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> {
                val title = intent.getStringExtra(EXTRA_TITLE) ?: "Running MKVToolNix job"
                val notification = buildNotification(title, 0)
                runCatching {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        startForeground(
                            NOTIFICATION_ID,
                            notification,
                            ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
                        )
                    } else {
                        startForeground(NOTIFICATION_ID, notification)
                    }
                    isForeground = true
                }.onFailure {
                    stopSelf()
                }
            }
            ACTION_UPDATE -> {
                val title = intent.getStringExtra(EXTRA_TITLE) ?: "Processing Matroska container"
                val progress = intent.getIntExtra(EXTRA_PROGRESS, 0)
                runCatching {
                    val manager = getSystemService(NotificationManager::class.java)
                    manager?.notify(NOTIFICATION_ID, buildNotification(title, progress))
                }
            }
            ACTION_STOP -> {
                runCatching {
                    if (isForeground) {
                        stopForeground(STOP_FOREGROUND_REMOVE)
                        isForeground = false
                    }
                    stopSelf()
                }
            }
        }
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        isForeground = false
        super.onDestroy()
    }

    private fun buildNotification(title: String, progress: Int): Notification {
        return NotificationCompat.Builder(this, MkvStudioApp.JOBS_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification_jobs)
            .setContentTitle(title)
            .setContentText(if (progress > 0) "$progress%" else "Preparing streams...")
            .setOnlyAlertOnce(true)
            .setOngoing(true)
            .setProgress(100, progress, progress == 0)
            .build()
    }
}
