package expo.modules.skdmnnative

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject

data class Binding(
  val id: String,
  val modifiers: List<String>,
  val keyCode: Int,
  val keyLabel: String,
  val packageName: String,
  val appLabel: String,
) {
  fun toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("modifiers", JSONArray(modifiers))
    put("keyCode", keyCode)
    put("keyLabel", keyLabel)
    put("packageName", packageName)
    put("appLabel", appLabel)
  }

  fun toMap(): Map<String, Any> = mapOf(
    "id" to id,
    "modifiers" to modifiers,
    "keyCode" to keyCode,
    "keyLabel" to keyLabel,
    "packageName" to packageName,
    "appLabel" to appLabel,
  )

  companion object {
    fun fromJson(o: JSONObject): Binding {
      val mods = mutableListOf<String>()
      val arr = o.getJSONArray("modifiers")
      for (i in 0 until arr.length()) mods.add(arr.getString(i))
      return Binding(
        id = o.getString("id"),
        modifiers = mods,
        keyCode = o.getInt("keyCode"),
        keyLabel = o.getString("keyLabel"),
        packageName = o.getString("packageName"),
        appLabel = o.getString("appLabel"),
      )
    }

    @Suppress("UNCHECKED_CAST")
    fun fromMap(m: Map<String, Any?>): Binding = Binding(
      id = m["id"] as String,
      modifiers = (m["modifiers"] as List<String>),
      keyCode = (m["keyCode"] as Number).toInt(),
      keyLabel = m["keyLabel"] as String,
      packageName = m["packageName"] as String,
      appLabel = m["appLabel"] as String,
    )
  }
}

object BindingsStore {
  private fun prefs(context: Context): SharedPreferences =
    context.getSharedPreferences(Constants.PREFS_NAME, Context.MODE_PRIVATE)

  fun getBindings(context: Context): List<Binding> {
    val raw = prefs(context).getString(Constants.KEY_BINDINGS, null) ?: return emptyList()
    return try {
      val arr = JSONArray(raw)
      List(arr.length()) { i -> Binding.fromJson(arr.getJSONObject(i)) }
    } catch (_: Throwable) {
      emptyList()
    }
  }

  fun setBindings(context: Context, bindings: List<Binding>) {
    val arr = JSONArray()
    bindings.forEach { arr.put(it.toJson()) }
    prefs(context).edit().putString(Constants.KEY_BINDINGS, arr.toString()).apply()
  }

  fun getModifier(context: Context): String =
    prefs(context).getString(Constants.KEY_MODIFIER, Constants.DEFAULT_MODIFIER)
      ?: Constants.DEFAULT_MODIFIER

  fun setModifier(context: Context, modifier: String) {
    prefs(context).edit().putString(Constants.KEY_MODIFIER, modifier).apply()
  }

  fun isDaemonEnabled(context: Context): Boolean =
    prefs(context).getBoolean(Constants.KEY_DAEMON_ENABLED, false)

  fun setDaemonEnabled(context: Context, enabled: Boolean) {
    prefs(context).edit().putBoolean(Constants.KEY_DAEMON_ENABLED, enabled).apply()
  }

  fun isCaptureMode(context: Context): Boolean =
    prefs(context).getBoolean(Constants.KEY_CAPTURE_MODE, false)

  fun setCaptureMode(context: Context, capture: Boolean) {
    prefs(context).edit().putBoolean(Constants.KEY_CAPTURE_MODE, capture).apply()
  }
}
