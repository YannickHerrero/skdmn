package expo.modules.skdmnnative

import android.accessibilityservice.AccessibilityService
import android.util.Log
import android.view.KeyEvent
import android.view.accessibility.AccessibilityEvent

class KeyDaemonService : AccessibilityService() {
  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    // We only care about key events; nothing to do here.
  }

  override fun onInterrupt() {
    // No-op.
  }

  override fun onKeyEvent(event: KeyEvent): Boolean {
    if (event.action != KeyEvent.ACTION_DOWN) return false
    if (event.repeatCount > 0) return false
    if (KeyMatching.isModifierKey(event.keyCode)) return false

    val ctx = applicationContext

    // Capture mode wins over normal binding match.
    if (BindingsStore.isCaptureMode(ctx)) {
      val mods = KeyMatching.activeModifiers(event.metaState)
      val label = KeyMatching.keyLabel(event.keyCode)
      BindingsStore.setCaptureMode(ctx, false)
      EventBus.onKeyCaptured?.invoke(event.keyCode, label, mods)
      Log.d(TAG, "Captured: $label mods=$mods")
      return true
    }

    if (!BindingsStore.isDaemonEnabled(ctx)) return false

    val bindings = BindingsStore.getBindings(ctx)
    val match = KeyMatching.findMatch(bindings, event) ?: return false
    val launched = PackageQuery.launchPackage(ctx, match.packageName)
    Log.d(TAG, "Match ${match.appLabel} launched=$launched")
    return launched
  }

  companion object {
    private const val TAG = "SkdmnKeyDaemon"
  }
}
