package com.ravenxd.optimizer

import android.app.ActivityManager
import android.content.Context
import android.os.Build
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/**
 * Read-only device information bridge.
 * All values are collected locally and are not transmitted.
 */
@CapacitorPlugin(name = "RavenDevice")
class RavenDevicePlugin : Plugin() {

    @PluginMethod
    fun getDeviceInfo(call: PluginCall) {
        try {
            val appContext = getContext()
            val activityManager =
                appContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memoryInfo = ActivityManager.MemoryInfo()
            activityManager.getMemoryInfo(memoryInfo)

            val result = JSObject().apply {
                put("manufacturer", Build.MANUFACTURER ?: "Unknown")
                put("model", Build.MODEL ?: "Unknown")
                put("androidRelease", Build.VERSION.RELEASE ?: "Unknown")
                put("sdkInt", Build.VERSION.SDK_INT)
                put("cpuCoreCount", Runtime.getRuntime().availableProcessors())
                put("totalRamMb", memoryInfo.totalMem / (1024L * 1024L))
                put("availableRamMb", memoryInfo.availMem / (1024L * 1024L))
                put("isLowMemory", memoryInfo.lowMemory)
                put("collectedAt", System.currentTimeMillis())
                put("source", "Android SDK")
            }

            call.resolve(result)
        } catch (error: Exception) {
            call.reject("Unable to read device information", error)
        }
    }
}
