package expo.modules.skdmnnative

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class ToggleReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != Constants.ACTION_TOGGLE) return
    val newState = !BindingsStore.isDaemonEnabled(context)
    BindingsStore.setDaemonEnabled(context, newState)
    if (newState) {
      DaemonForegroundService.start(context)
    } else {
      DaemonForegroundService.stop(context)
    }
    EventBus.onDaemonStateChanged?.invoke(newState)
  }
}
