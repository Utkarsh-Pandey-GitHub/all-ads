package com.adopsai.apppicker

import android.content.Intent
import android.content.pm.PackageManager
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID

/** Launcher-visible apps only. The full device inventory never leaves the phone. */
class AdOpsAppPickerModule : Module() {
  private val context get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  @Suppress("DEPRECATION")
  private fun visibleApps() = context.packageManager.queryIntentActivities(
    Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER),
    PackageManager.MATCH_ALL
  ).filter { it.activityInfo.packageName != context.packageName }

  override fun definition() = ModuleDefinition {
    Name("AdOpsAppPicker")
    AsyncFunction("listApps") {
      val manager = context.packageManager
      visibleApps().distinctBy { it.activityInfo.packageName }.map { entry ->
        val packageName = entry.activityInfo.packageName
        mapOf("name" to entry.loadLabel(manager).toString(), "packageName" to packageName,
          "storeUrl" to "https://play.google.com/store/apps/details?id=$packageName")
      }.sortedBy { it["name"]?.lowercase() }
    }
    AsyncFunction("exportApp") { packageName: String ->
      // Resolve only an app the user could select from the visible launcher list.
      val app = visibleApps().firstOrNull { it.activityInfo.packageName == packageName }
        ?: throw IllegalArgumentException("The selected app is not available on this device.")
      val info = app.activityInfo.applicationInfo
      val source = File(info.sourceDir)
      require(source.isFile && source.canRead()) { "Android does not allow reading this app package. Use its store link." }
      require(source.length() <= 12L * 1024L * 1024L) { "This app package is larger than 12 MB. Its store link can still be analyzed." }
      val folder = File(context.cacheDir, "adops-selected-apps").apply { mkdirs() }
      // Expire only copies owned by this module; never touch installed applications.
      folder.listFiles()?.filter { System.currentTimeMillis() - it.lastModified() > 3600000L }?.forEach { it.delete() }
      val destination = File(folder, "${UUID.randomUUID()}.apk")
      source.copyTo(destination)
      mapOf("uri" to destination.toURI().toString(), "name" to "$packageName.apk",
        "size" to destination.length().toDouble(), "splitApk" to (!info.splitSourceDirs.isNullOrEmpty()))
    }
  }
}
