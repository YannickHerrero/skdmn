package expo.modules.skdmnnative

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.text.TextUtils

object AccessibilityHelper {
  private const val SERVICE_CLASS = "expo.modules.skdmnnative.KeyDaemonService"

  fun isEnabled(context: Context): Boolean {
    val expected = ComponentName(context.packageName, SERVICE_CLASS).flattenToString()
    val enabled = Settings.Secure.getString(
      context.contentResolver,
      Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
    ) ?: return false
    val splitter = TextUtils.SimpleStringSplitter(':').apply { setString(enabled) }
    while (splitter.hasNext()) {
      val component = ComponentName.unflattenFromString(splitter.next()) ?: continue
      if (component.packageName == context.packageName &&
        component.className == SERVICE_CLASS
      ) return true
    }
    // Fallback: short class name match
    return enabled.split(':').any { it.endsWith(SERVICE_CLASS) && it.startsWith(context.packageName) }
  }

  fun openSettings(context: Context) {
    val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    context.startActivity(intent)
  }
}
