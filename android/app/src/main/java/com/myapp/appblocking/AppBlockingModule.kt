package com.myapp.appblocking

import android.app.Activity
import android.app.admin.DevicePolicyManager
import android.content.Intent
import android.content.ComponentName
import android.net.Uri
import android.net.VpnService
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.myapp.appblocking.admin.NetGuardDeviceAdminReceiver

class AppBlockingModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext), ActivityEventListener {

  private val blockedApps = linkedSetOf<String>()
  private var isVpnRunning = false
  private val isDeviceRooted = checkIfDeviceIsRooted()
  private var pendingVpnPromise: Promise? = null
  private var pendingVpnPackageName: String? = null
  private var pendingVpnUid: Int = -1
  private var pendingDeviceAdminPromise: Promise? = null
  private var pendingUninstallPromise: Promise? = null
  private var pendingUninstallPackageName: String? = null

  init {
    reactContext.addActivityEventListener(this)
  }

  override fun getName(): String = MODULE_NAME

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    if (requestCode != VPN_PERMISSION_REQUEST_CODE) {
      if (requestCode == DEVICE_ADMIN_REQUEST_CODE) {
        val promise = pendingDeviceAdminPromise ?: return
        pendingDeviceAdminPromise = null
        promise.resolve(isDeviceAdminActive())
        return
      }

      if (requestCode == UNINSTALL_REQUEST_CODE) {
        val promise = pendingUninstallPromise ?: return
        val packageName = pendingUninstallPackageName
        pendingUninstallPromise = null
        pendingUninstallPackageName = null
        promise.resolve(resultCode == Activity.RESULT_OK || packageName == null)
        return
      }

      return
    }

    val promise = pendingVpnPromise ?: return
    val packageName = pendingVpnPackageName
    val uid = pendingVpnUid
    clearPendingVpnRequest()

    val vpnPermissionGranted = resultCode == Activity.RESULT_OK || hasVpnPermission()

    if (vpnPermissionGranted && packageName != null && uid != -1) {
      try {
        blockedApps.add(packageName)
        val started = restartVpnWithCurrentBlockList()
        if (started) {
          promise.resolve(buildResultMap(packageName, uid, "vpn"))
        } else {
          promise.reject("BLOCKING_ERROR", "Failed to start VPN")
        }
      } catch (error: Exception) {
        promise.reject("BLOCKING_ERROR", error.message, error)
      }
    } else {
      promise.reject(
        "VPN_PERMISSION_DENIED",
        "VPN permission is required to block internet on non-rooted devices"
      )
    }
  }

  override fun onNewIntent(intent: Intent) = Unit

  @ReactMethod
  fun blockApp(packageName: String, promise: Promise) {
    try {
      val uid = getAppUid(packageName)
      if (uid == -1) {
        promise.reject("APP_NOT_FOUND", "App with package $packageName not found")
        return
      }

      if (isDeviceRooted) {
        executeIptablesCommand(uid, block = true)
        blockedApps.add(packageName)
        promise.resolve(buildResultMap(packageName, uid, "iptables"))
        return
      }

      if (hasVpnPermission()) {
        blockedApps.add(packageName)
        val started = restartVpnWithCurrentBlockList()
        if (started) {
          promise.resolve(buildResultMap(packageName, uid, "vpn"))
        } else {
          promise.reject("BLOCKING_ERROR", "Failed to start VPN")
        }
        return
      }

      requestVpnPermission(packageName, uid, promise)
    } catch (error: Exception) {
      promise.reject("BLOCKING_ERROR", error.message, error)
    }
  }

  @ReactMethod
  fun unblockApp(packageName: String, promise: Promise) {
    try {
      val uid = getAppUid(packageName)
      if (uid == -1) {
        promise.reject("APP_NOT_FOUND", "App with package $packageName not found")
        return
      }

      if (isDeviceRooted) {
        executeIptablesCommand(uid, block = false)
        blockedApps.remove(packageName)
      } else {
        blockedApps.remove(packageName)
        if (blockedApps.isEmpty()) {
          stopVpn()
        } else {
          restartVpnWithCurrentBlockList()
        }
      }

      promise.resolve(buildResultMap(packageName, uid, if (isDeviceRooted) "iptables" else "vpn"))
    } catch (error: Exception) {
      promise.reject("BLOCKING_ERROR", error.message, error)
    }
  }

  @ReactMethod
  fun getBlockingStatus(promise: Promise) {
    val status = Arguments.createMap().apply {
      putBoolean("isRooted", isDeviceRooted)
      putString("blockingMethod", if (isDeviceRooted) "iptables" else "vpn")
      putInt("blockedAppsCount", blockedApps.size)
      putBoolean("vpnRunning", isVpnRunning)
    }
    promise.resolve(status)
  }

  @ReactMethod
  fun isDeviceAdminActive(promise: Promise) {
    promise.resolve(isDeviceAdminActive())
  }

  @ReactMethod
  fun requestDeviceAdmin(promise: Promise) {
    if (isDeviceAdminActive()) {
      promise.resolve(true)
      return
    }

    if (pendingDeviceAdminPromise != null) {
      promise.reject("DEVICE_ADMIN_PENDING", "Device admin request is already in progress")
      return
    }

    val activity = reactContext.currentActivity
      ?: throw Exception("Device admin permission requires an active screen")

    pendingDeviceAdminPromise = promise
    val adminComponent = ComponentName(reactContext, NetGuardDeviceAdminReceiver::class.java)
    val intent = Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN).apply {
      putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, adminComponent)
      putExtra(
        DevicePolicyManager.EXTRA_ADD_EXPLANATION,
        "Allow device admin so NetGuard can control app removal and related device management actions."
      )
    }

    activity.startActivityForResult(intent, DEVICE_ADMIN_REQUEST_CODE)
  }

  @ReactMethod
  fun uninstallApp(packageName: String, promise: Promise) {
    try {
      if (!isDeviceAdminActive()) {
        promise.reject("DEVICE_ADMIN_REQUIRED", "Device admin permission is required to uninstall apps from NetGuard")
        return
      }

      val activity = reactContext.currentActivity
        ?: throw Exception("Uninstall requires an active screen")

      if (pendingUninstallPromise != null) {
        promise.reject("UNINSTALL_PENDING", "Another uninstall request is already in progress")
        return
      }

      pendingUninstallPromise = promise
      pendingUninstallPackageName = packageName

      val intent = Intent(Intent.ACTION_DELETE).apply {
        data = Uri.parse("package:$packageName")
      }

      activity.startActivityForResult(intent, UNINSTALL_REQUEST_CODE)
    } catch (error: Exception) {
      promise.reject("UNINSTALL_ERROR", error.message, error)
    }
  }

  @ReactMethod
  fun setSelfUninstallBlocked(blocked: Boolean, promise: Promise) {
    try {
      if (!isDeviceAdminActive()) {
        promise.reject("DEVICE_ADMIN_REQUIRED", "Device admin permission is required to protect this app from uninstall")
        return
      }

      val policyManager = reactContext.getSystemService(android.content.Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
      val adminComponent = ComponentName(reactContext, NetGuardDeviceAdminReceiver::class.java)
      policyManager.setUninstallBlocked(adminComponent, reactContext.packageName, blocked)
      promise.resolve(true)
    } catch (error: Exception) {
      promise.reject("UNINSTALL_PROTECTION_ERROR", error.message, error)
    }
  }

  @ReactMethod
  fun isSelfUninstallBlocked(promise: Promise) {
    try {
      if (!isDeviceAdminActive()) {
        promise.resolve(false)
        return
      }

      val policyManager = reactContext.getSystemService(android.content.Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
      val adminComponent = ComponentName(reactContext, NetGuardDeviceAdminReceiver::class.java)
      promise.resolve(policyManager.isUninstallBlocked(adminComponent, reactContext.packageName))
    } catch (error: Exception) {
      promise.reject("UNINSTALL_PROTECTION_ERROR", error.message, error)
    }
  }

  private fun hasVpnPermission(): Boolean {
    return VpnService.prepare(reactContext) == null
  }

  private fun requestVpnPermission(packageName: String, uid: Int, promise: Promise) {
    if (pendingVpnPromise != null) {
      promise.reject("VPN_PERMISSION_PENDING", "VPN permission request is already in progress")
      return
    }

    val activity = reactContext.currentActivity
      ?: throw Exception("VPN permission requires an active screen")

    val prepareIntent = VpnService.prepare(activity)
    if (prepareIntent == null) {
      blockedApps.add(packageName)
      val started = restartVpnWithCurrentBlockList()
      if (started) {
        promise.resolve(buildResultMap(packageName, uid, "vpn"))
      } else {
        promise.reject("BLOCKING_ERROR", "Failed to start VPN")
      }
      return
    }

    pendingVpnPromise = promise
    pendingVpnPackageName = packageName
    pendingVpnUid = uid
    activity.startActivityForResult(prepareIntent, VPN_PERMISSION_REQUEST_CODE)
  }

  private fun clearPendingVpnRequest() {
    pendingVpnPromise = null
    pendingVpnPackageName = null
    pendingVpnUid = -1
  }

  private fun restartVpnWithCurrentBlockList(): Boolean {
    if (blockedApps.isEmpty()) {
      stopVpn()
      return false
    }

    AppBlockingVpnService.start(reactContext, blockedApps.toList())

    // Wait briefly for service to start and verify success; this helps JS callers
    // know whether the VPN actually started and bound apps.
    try {
      Thread.sleep(300)
    } catch (ignored: InterruptedException) {
    }

    // Check the VPN service reported success
    val started = try {
      AppBlockingVpnService.getLastStartSucceeded()
    } catch (e: Exception) {
      false
    }

    isVpnRunning = started
    return started
  }

  private fun checkIfDeviceIsRooted(): Boolean {
    return try {
      Runtime.getRuntime().exec("which su").waitFor() == 0
    } catch (error: Exception) {
      false
    }
  }

  private fun getAppUid(packageName: String): Int {
    return try {
      reactContext.packageManager.getApplicationInfo(packageName, 0).uid
    } catch (e: Exception) {
      -1
    }
  }

  private fun executeIptablesCommand(uid: Int, block: Boolean) {
    val commands = if (block) {
      listOf(
        "iptables -I OUTPUT -m owner --uid-owner $uid -j DROP",
        "iptables -I OUTPUT -m owner --uid-owner $uid -p udp -j DROP"
      )
    } else {
      listOf(
        "iptables -D OUTPUT -m owner --uid-owner $uid -j DROP",
        "iptables -D OUTPUT -m owner --uid-owner $uid -p udp -j DROP"
      )
    }

    for (command in commands) {
      try {
        val process = Runtime.getRuntime().exec(arrayOf("su", "-c", command))
        process.waitFor()
        process.destroy()
      } catch (e: Exception) {
        throw Exception("Failed to execute iptables command: ${e.message}")
      }
    }
  }

  private fun stopVpn() {
    try {
      AppBlockingVpnService.stop(reactContext)
      isVpnRunning = false
    } catch (e: Exception) {
      throw Exception("Failed to stop VPN: ${e.message}")
    }
  }

  override fun onCatalystInstanceDestroy() {
    reactContext.removeActivityEventListener(this)
    super.onCatalystInstanceDestroy()
  }

  companion object {
    private const val MODULE_NAME = "AppBlocking"
    private const val VPN_PERMISSION_REQUEST_CODE = 4621
    private const val DEVICE_ADMIN_REQUEST_CODE = 4622
    private const val UNINSTALL_REQUEST_CODE = 4623
  }

  private fun buildResultMap(packageName: String, uid: Int, method: String) =
    Arguments.createMap().apply {
      putBoolean("success", true)
      putString("packageName", packageName)
      putInt("uid", uid)
      putString("method", method)
    }

  private fun isDeviceAdminActive(): Boolean {
    val componentName = ComponentName(reactContext, NetGuardDeviceAdminReceiver::class.java)
    val policyManager = reactContext.getSystemService(android.content.Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
    return policyManager.isAdminActive(componentName)
  }
}
