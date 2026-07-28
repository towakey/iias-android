package com.iiasandroid.floating

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule.RCTDeviceEventEmitter

class FloatingModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "FloatingModule"

    @ReactMethod
    fun startFloating() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(reactContext)) {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:${reactContext.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            reactContext.startActivity(intent)
            return
        }
        val intent = Intent(reactContext, FloatingService::class.java)
        reactContext.startService(intent)
    }

    @ReactMethod
    fun stopFloating() {
        val intent = Intent(reactContext, FloatingService::class.java)
        reactContext.stopService(intent)
    }

    companion object {
        @Volatile
        var instance: FloatingModule? = null
            private set

        fun getInstance(context: ReactApplicationContext): FloatingModule {
            return instance ?: FloatingModule(context).also { instance = it }
        }

        fun sendClickEvent(service: FloatingService) {
            instance?.sendClickEvent()
        }
    }

    init {
        instance = this
    }

    fun getReactContext(): ReactApplicationContext = reactContext

    private fun sendClickEvent() {
        if (reactContext.hasActiveReactInstance()) {
            reactContext.getJSModule(RCTDeviceEventEmitter::class.java)
                ?.emit("onFloatingIconPressed", null)
        }
    }
}
