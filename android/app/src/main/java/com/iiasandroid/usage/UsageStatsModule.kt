package com.iiasandroid.usage

import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Process
import android.provider.Settings
import com.facebook.react.bridge.*

class UsageStatsModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "UsageStatsBridge"

    private fun usageStatsManager(): UsageStatsManager? {
        return reactApplicationContext.getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager
    }

    @ReactMethod
    fun isUsageAccessGranted(promise: Promise) {
        val appOps = reactApplicationContext.getSystemService(Context.APP_OPS_SERVICE) as? AppOpsManager ?: run {
            promise.resolve(false)
            return
        }
        val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            appOps.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), reactApplicationContext.packageName)
        } else {
            @Suppress("DEPRECATION")
            appOps.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), reactApplicationContext.packageName)
        }
        promise.resolve(mode == AppOpsManager.MODE_ALLOWED)
    }

    @ReactMethod
    fun openUsageAccessSettings() {
        val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        reactApplicationContext.startActivity(intent)
    }

    @ReactMethod
    fun queryForegroundEvents(startTime: Double, endTime: Double, promise: Promise) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) {
            promise.resolve(WritableNativeArray())
            return
        }
        val manager = usageStatsManager() ?: run {
            promise.resolve(WritableNativeArray())
            return
        }

        val events = manager.queryEvents(startTime.toLong(), endTime.toLong())
        val result = WritableNativeArray()
        val event = UsageEvents.Event()
        while (events.hasNextEvent()) {
            events.getNextEvent(event)
            if (event.eventType == UsageEvents.Event.MOVE_TO_FOREGROUND) {
                val map = WritableNativeMap().apply {
                    putString("package", event.packageName)
                    putDouble("timestamp", event.timeStamp.toDouble())
                    putString("className", event.className ?: "")
                    putString("event", "FOREGROUND")
                }
                result.pushMap(map)
            }
        }
        promise.resolve(result)
    }
}
