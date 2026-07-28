package com.iiasandroid.history

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.iiasandroid.floating.FloatingModule

class HistoryAccessibilityService : AccessibilityService() {

    private var lastSentUrl = ""
    private var lastSentAt = 0L

    private fun getSyncIntervalMs(): Long {
        val prefs = getSharedPreferences("iias", Context.MODE_PRIVATE)
        val seconds = prefs.getInt("sync_interval", 300)
        return seconds * 1000L
    }

    private fun shouldSend(url: String): Boolean {
        val now = System.currentTimeMillis()
        if (url == lastSentUrl && (now - lastSentAt) < getSyncIntervalMs()) {
            return false
        }
        lastSentUrl = url
        lastSentAt = now
        return true
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        serviceInfo = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED or AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            flags = AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS
            packageNames = arrayOf("com.android.chrome")
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event?.eventType != AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED &&
            event?.eventType != AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED) return
        val root = event.source ?: return
        if (root.packageName != "com.android.chrome") return
        val urlBar = findUrlBar(root)
        val url = urlBar?.text?.toString() ?: ""
        if (url.isNotEmpty() && (url.startsWith("http://") || url.startsWith("https://")) && shouldSend(url)) {
            sendUrl(url)
        }
        root.recycle()
    }

    private fun findUrlBar(node: AccessibilityNodeInfo): AccessibilityNodeInfo? {
        if (node.viewIdResourceName == "com.android.chrome:id/url_bar") return node
        for (i in 0 until node.childCount) {
            val child = node.getChild(i) ?: continue
            findUrlBar(child)?.let { return it }
        }
        return null
    }

    private fun sendUrl(url: String) {
        val module = FloatingModule.instance
        val ctx = module?.getReactContext() ?: return
        if (ctx.hasActiveReactInstance()) {
            ctx.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                ?.emit("onBrowserUrlChanged", url)
        }
    }

    override fun onInterrupt() {}
}
