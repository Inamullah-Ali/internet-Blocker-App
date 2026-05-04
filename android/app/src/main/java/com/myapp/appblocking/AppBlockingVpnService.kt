package com.myapp.appblocking

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.VpnService
import android.os.Build
import android.os.ParcelFileDescriptor
import com.myapp.MainActivity
import java.io.FileInputStream
import java.io.IOException
import java.util.concurrent.atomic.AtomicBoolean

class AppBlockingVpnService : VpnService() {
  private var vpnInterface: ParcelFileDescriptor? = null
  private var workerThread: Thread? = null
  private val running = AtomicBoolean(false)
  private var activeAllowedApps: List<String> = emptyList()

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    when (intent?.action) {
      ACTION_STOP -> stopVpn()
      ACTION_START, null -> startVpn(intent?.getStringArrayListExtra(EXTRA_ALLOWED_APPS) ?: arrayListOf())
    }
    return START_STICKY
  }

  private fun startVpn(allowedApps: List<String>) {
    stopVpnInternal(false)

    try {
      activeAllowedApps = allowedApps.distinct()
      startForeground(NOTIFICATION_ID, buildNotification())

      val builder = Builder()
        .setSession("AppBlocker")
        .addAddress("10.0.0.1", 24)
        .addAddress("fd00:1:fd00:1::1", 64)
        .addRoute("0.0.0.0", 0)
        .addRoute("::", 0)
        .addDnsServer("8.8.8.8")
        .addDnsServer("8.8.4.4")
        .addDnsServer("2001:4860:4860::8888")
        .addDnsServer("2001:4860:4860::8844")

      var addedAppsCount = 0
      activeAllowedApps.forEach { packageName ->
        try {
          builder.addAllowedApplication(packageName)
          addedAppsCount += 1
        } catch (ignored: Exception) {
          // Ignore single invalid entries; validation below ensures we don't run with none.
        }
      }

      if (activeAllowedApps.isNotEmpty() && addedAppsCount == 0) {
        throw IOException("No target apps were bound to VPN")
      }

      vpnInterface = builder.establish()
      if (vpnInterface == null) {
        throw IOException("Failed to establish VPN interface")
      }

      // Mark start success for callers that check the flag.
      lastStartSucceeded = true

      running.set(true)
      workerThread = Thread { drainPackets() }.apply { start() }
    } catch (e: Exception) {
      e.printStackTrace()
      stopVpnInternal(false)
    }
  }

  private fun drainPackets() {
    val descriptor = vpnInterface?.fileDescriptor ?: return
    val inputStream = FileInputStream(descriptor)
    val buffer = ByteArray(32767)

    try {
      while (running.get()) {
        val length = inputStream.read(buffer)
        if (length <= 0) {
          break
        }
      }
    } catch (ignored: IOException) {
      // The tunnel is intentionally drained and discarded.
    } finally {
      try {
        inputStream.close()
      } catch (ignored: IOException) {
      }
    }
  }

  private fun stopVpn() {
    stopVpnInternal(true)
  }

  private fun stopVpnInternal(stopSelf: Boolean) {
    running.set(false)

    try {
      workerThread?.interrupt()
      workerThread = null
      vpnInterface?.close()
      vpnInterface = null
    } catch (e: IOException) {
      e.printStackTrace()
    }

    if (stopSelf) {
      stopForeground(STOP_FOREGROUND_REMOVE)
      stopSelf()
    }
  }

  override fun onDestroy() {
    super.onDestroy()
    stopVpnInternal(true)
  }

  private fun buildNotification(): Notification {
    val channelId = NOTIFICATION_CHANNEL_ID
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(
        channelId,
        "Internet blocker",
        NotificationManager.IMPORTANCE_LOW,
      )
      val manager = getSystemService(NotificationManager::class.java)
      manager?.createNotificationChannel(channel)
    }

    val launchIntent = Intent(this, MainActivity::class.java).apply {
      flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
    }
    val pendingIntent = PendingIntent.getActivity(
      this,
      0,
      launchIntent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )

    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(this, channelId)
    } else {
      Notification.Builder(this)
    }

    return builder
      .setContentTitle("Internet blocker active")
      .setContentText("Blocked apps are being routed through a local VPN tunnel")
      .setSmallIcon(android.R.drawable.stat_sys_warning)
      .setContentIntent(pendingIntent)
      .setOngoing(true)
      .build()
  }

  companion object {
    const val ACTION_START = "com.myapp.appblocking.START_VPN"
    const val ACTION_STOP = "com.myapp.appblocking.STOP_VPN"
    const val EXTRA_ALLOWED_APPS = "com.myapp.appblocking.EXTRA_ALLOWED_APPS"
    private const val NOTIFICATION_CHANNEL_ID = "app_blocker_vpn"
    private const val NOTIFICATION_ID = 1001

    @Volatile
    private var lastStartSucceeded: Boolean = false

    fun start(context: Context, allowedApps: List<String>) {
      // Reset the last-start flag; the running service will set it to true on success.
      lastStartSucceeded = false

      val intent = Intent(context, AppBlockingVpnService::class.java).apply {
        action = ACTION_START
        putStringArrayListExtra(EXTRA_ALLOWED_APPS, ArrayList(allowedApps))
      }

      try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          context.startForegroundService(intent)
        } else {
          context.startService(intent)
        }
      } catch (error: Exception) {
        // Some OEM ROMs can reject foreground startup from this path.
        // Retry as normal service to keep VPN setup resilient after consent.
        context.startService(intent)
      }
    }

    fun stop(context: Context) {
      val intent = Intent(context, AppBlockingVpnService::class.java).apply {
        action = ACTION_STOP
      }
      context.startService(intent)
    }

    fun getLastStartSucceeded(): Boolean = lastStartSucceeded
  }
}
