package expo.modules.skdmnnative

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat

class DaemonForegroundService : Service() {
  override fun onBind(intent: Intent?): IBinder? = null

  override fun onCreate() {
    super.onCreate()
    ensureChannel()
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val notification = buildNotification()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(
        Constants.NOTIFICATION_ID,
        notification,
        ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE,
      )
    } else {
      startForeground(Constants.NOTIFICATION_ID, notification)
    }
    return START_STICKY
  }

  override fun onDestroy() {
    super.onDestroy()
  }

  private fun ensureChannel() {
    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (nm.getNotificationChannel(Constants.NOTIFICATION_CHANNEL_ID) != null) return
    val channel = NotificationChannel(
      Constants.NOTIFICATION_CHANNEL_ID,
      "skdmn daemon",
      NotificationManager.IMPORTANCE_LOW,
    ).apply {
      description = "Status of the keyboard-shortcut daemon"
      setShowBadge(false)
    }
    nm.createNotificationChannel(channel)
  }

  private fun buildNotification(): Notification {
    val bindingsCount = BindingsStore.getBindings(this).size
    val toggleIntent = Intent(this, ToggleReceiver::class.java).apply {
      action = Constants.ACTION_TOGGLE
      `package` = packageName
    }
    val togglePending = PendingIntent.getBroadcast(
      this,
      0,
      toggleIntent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    val iconRes = applicationInfo.icon.takeIf { it != 0 } ?: android.R.drawable.ic_menu_preferences

    return NotificationCompat.Builder(this, Constants.NOTIFICATION_CHANNEL_ID)
      .setSmallIcon(iconRes)
      .setContentTitle("skdmn — active")
      .setContentText("$bindingsCount binding${if (bindingsCount == 1) "" else "s"} listening")
      .setOngoing(true)
      .setSilent(true)
      .setCategory(NotificationCompat.CATEGORY_SERVICE)
      .addAction(0, "Disable", togglePending)
      .build()
  }

  companion object {
    fun start(context: Context) {
      val intent = Intent(context, DaemonForegroundService::class.java)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        context.startForegroundService(intent)
      } else {
        context.startService(intent)
      }
    }

    fun stop(context: Context) {
      context.stopService(Intent(context, DaemonForegroundService::class.java))
    }
  }
}
