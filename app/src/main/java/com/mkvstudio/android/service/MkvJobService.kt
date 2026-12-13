package com.mkvstudio.android.service

import android.app.Notification
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.mkvstudio.android.MainActivity
import com.mkvstudio.android.MkvStudioApp
import com.mkvstudio.android.R

object MkvJobControlBus {
    @Volatile
    var onCancelRequested: ((String) -> Unit)? = null
}

/**
 * Foreground Service keeping long-running 4K Matroska muxing, extraction, and in-place
 * header patching jobs alive with interactive Cancel notification controls and completion alerts.
 */
class MkvJobService : Service() {

    companion object {
        const val ACTION_START = "com.mkvstudio.android.action.START_JOB"
        const val ACTION_UPDATE = "com.mkvstudio.android.action.UPDATE_JOB"
        const val ACTION_CANCEL_JOB = "com.mkvstudio.android.action.CANCEL_JOB"
        const val ACTION_COMPLETE = "com.mkvstudio.android.action.COMPLETE_JOB"
        const val ACTION_STOP = "com.mkvstudio.android.action.STOP_JOB"
        const val EXTRA_TITLE = "extra_title"
        const val EXTRA_PROGRESS = "extra_progress"
        const val EXTRA_JOB_ID = "extra_job_id"
        const val EXTRA_SUCCESS = "extra_success"
        const val EXTRA_SUMMARY = "extra_summary"
        const val NOTIFICATION_ID = 4401
        const val COMPLETION_NOTIFICATION_ID = 4402
    }

    private var isForeground = false
    private var currentJobId: String = ""

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> {
                val title = intent.getStringExtra(EXTRA_TITLE) ?: "Running MKVToolNix job"
                val jobId = intent.getStringExtra(EXTRA_JOB_ID).orEmpty()
                currentJobId = jobId
                val notification = buildProgressNotification(title, 0, jobId)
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
                val jobId = intent.getStringExtra(EXTRA_JOB_ID)?.ifBlank { currentJobId } ?: currentJobId
                runCatching {
                    val manager = getSystemService(NotificationManager::class.java)
                    manager?.notify(NOTIFICATION_ID, buildProgressNotification(title, progress, jobId))
                }
            }
            ACTION_CANCEL_JOB -> {
                val jobId = intent.getStringExtra(EXTRA_JOB_ID)?.ifBlank { currentJobId } ?: currentJobId
                if (jobId.isNotBlank()) {
                    MkvJobControlBus.onCancelRequested?.invoke(jobId)
                }
            }
            ACTION_COMPLETE -> {
                val title = intent.getStringExtra(EXTRA_TITLE) ?: "MKVToolNix job finished"
                val success = intent.getBooleanExtra(EXTRA_SUCCESS, true)
                val summary = intent.getStringExtra(EXTRA_SUMMARY)
                    ?: if (success) "Completed successfully" else "Job failed — tap to inspect logs"
                runCatching {
                    val manager = getSystemService(NotificationManager::class.java)
                    manager?.notify(COMPLETION_NOTIFICATION_ID, buildCompletionNotification(title, summary))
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

    private fun openAppPendingIntent(): PendingIntent {
        val openIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        return PendingIntent.getActivity(
            this,
            101,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun buildProgressNotification(title: String, progress: Int, jobId: String): Notification {
        val builder = NotificationCompat.Builder(this, MkvStudioApp.JOBS_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification_jobs)
            .setContentTitle(title)
            .setContentText(if (progress > 0) "$progress%" else "Preparing streams...")
            .setContentIntent(openAppPendingIntent())
            .setOnlyAlertOnce(true)
            .setOngoing(true)
            .setProgress(100, progress, progress == 0)

        if (jobId.isNotBlank()) {
            val cancelIntent = Intent(this, MkvJobService::class.java).apply {
                action = ACTION_CANCEL_JOB
                putExtra(EXTRA_JOB_ID, jobId)
            }
            val cancelPi = PendingIntent.getService(
                this,
                jobId.hashCode(),
                cancelIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            builder.addAction(0, "Cancel", cancelPi)
        }
        return builder.build()
    }

    private fun buildCompletionNotification(title: String, summary: String): Notification {
        val openPi = openAppPendingIntent()
        return NotificationCompat.Builder(this, MkvStudioApp.JOBS_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification_jobs)
            .setContentTitle(title)
            .setContentText(summary)
            .setContentIntent(openPi)
            .setAutoCancel(true)
            .addAction(0, "Open App", openPi)
            .build()
    }
}
