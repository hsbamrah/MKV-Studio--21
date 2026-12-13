package com.mkvstudio.android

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
