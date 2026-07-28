package com.iiasandroid.settings

import android.content.Context
import android.content.SharedPreferences
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class SettingsBridge(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "SettingsBridge"

    private fun prefs(): SharedPreferences {
        return reactApplicationContext.getSharedPreferences("iias", Context.MODE_PRIVATE)
    }

    @ReactMethod
    fun saveSyncInterval(seconds: Int) {
        prefs().edit().putInt("sync_interval", seconds).apply()
    }

    @ReactMethod
    fun getSyncInterval(): Int {
        return prefs().getInt("sync_interval", 300)
    }
}
