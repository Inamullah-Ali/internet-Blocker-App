package com.myapp.installedapps

import android.content.Intent
import android.content.pm.ApplicationInfo
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.ByteArrayOutputStream

class InstalledAppsModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = MODULE_NAME

  @ReactMethod
  fun getInstalledApps(promise: Promise) {
    try {
      val packageManager = reactContext.packageManager
      val intent = Intent(Intent.ACTION_MAIN, null).addCategory(Intent.CATEGORY_LAUNCHER)
      val resolveInfos = packageManager.queryIntentActivities(intent, 0)

      val apps = Arguments.createArray()
      val uniqueAppsByPackage = LinkedHashMap<String, Pair<String, Boolean>>()

      resolveInfos
        .sortedBy { it.loadLabel(packageManager).toString().lowercase() }
        .forEach { resolveInfo ->
          val activityInfo = resolveInfo.activityInfo ?: return@forEach
          val applicationInfo = activityInfo.applicationInfo ?: return@forEach
          val appName = resolveInfo.loadLabel(packageManager).toString()
          val packageName = activityInfo.packageName
          val isSystemApp = (applicationInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0
          val isSelfApp = packageName == reactContext.packageName

          if (uniqueAppsByPackage.containsKey(packageName)) {
            return@forEach
          }

          uniqueAppsByPackage[packageName] = appName to isSystemApp
          val icon = drawableToBase64(resolveInfo.loadIcon(packageManager))

          val app = Arguments.createMap().apply {
            putString("id", packageName)
            putString("name", appName)
            putString("packageName", packageName)
            putString("subtitle", packageName)
            putString("icon", icon)
            putBoolean("systemApp", isSystemApp)
            putBoolean("isSelfApp", isSelfApp)
          }

          apps.pushMap(app)
        }

      promise.resolve(apps)
    } catch (error: Exception) {
      promise.reject(ERROR_GETTING_APPS, error)
    }
  }

  private fun drawableToBase64(drawable: Drawable): String? {
    val bitmap = when (drawable) {
      is BitmapDrawable -> drawable.bitmap
      else -> {
        val width = if (drawable.intrinsicWidth > 0) drawable.intrinsicWidth else DEFAULT_ICON_SIZE
        val height = if (drawable.intrinsicHeight > 0) drawable.intrinsicHeight else DEFAULT_ICON_SIZE
        val safeWidth = if (width > 0) width else DEFAULT_ICON_SIZE
        val safeHeight = if (height > 0) height else DEFAULT_ICON_SIZE
        val createdBitmap = Bitmap.createBitmap(safeWidth, safeHeight, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(createdBitmap)
        drawable.setBounds(0, 0, canvas.width, canvas.height)
        drawable.draw(canvas)
        createdBitmap
      }
    }

    val outputStream = ByteArrayOutputStream()
    bitmap.compress(Bitmap.CompressFormat.PNG, 100, outputStream)
    return Base64.encodeToString(outputStream.toByteArray(), Base64.NO_WRAP)
  }

  companion object {
    private const val MODULE_NAME = "InstalledApps"
    private const val ERROR_GETTING_APPS = "ERROR_GETTING_APPS"
    private const val DEFAULT_ICON_SIZE = 128
  }
}