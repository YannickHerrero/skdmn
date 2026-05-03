package expo.modules.skdmnnative

import android.view.KeyEvent

object KeyMatching {
  private val MOD_BITS = mapOf(
    "ALT" to KeyEvent.META_ALT_ON,
    "CTRL" to KeyEvent.META_CTRL_ON,
    "SHIFT" to KeyEvent.META_SHIFT_ON,
    "META" to KeyEvent.META_META_ON,
  )

  fun activeModifiers(metaState: Int): List<String> =
    MOD_BITS.entries.filter { (metaState and it.value) != 0 }.map { it.key }

  fun isModifierKey(keyCode: Int): Boolean = when (keyCode) {
    KeyEvent.KEYCODE_ALT_LEFT, KeyEvent.KEYCODE_ALT_RIGHT,
    KeyEvent.KEYCODE_CTRL_LEFT, KeyEvent.KEYCODE_CTRL_RIGHT,
    KeyEvent.KEYCODE_SHIFT_LEFT, KeyEvent.KEYCODE_SHIFT_RIGHT,
    KeyEvent.KEYCODE_META_LEFT, KeyEvent.KEYCODE_META_RIGHT,
    KeyEvent.KEYCODE_FUNCTION, KeyEvent.KEYCODE_CAPS_LOCK,
    KeyEvent.KEYCODE_NUM_LOCK, KeyEvent.KEYCODE_SCROLL_LOCK -> true
    else -> false
  }

  /** Find a binding whose modifiers and keycode match exactly. */
  fun findMatch(bindings: List<Binding>, event: KeyEvent): Binding? {
    val active = activeModifiers(event.metaState).toSet()
    return bindings.firstOrNull { b ->
      b.keyCode == event.keyCode && b.modifiers.toSet() == active
    }
  }

  fun keyLabel(keyCode: Int): String {
    val raw = KeyEvent.keyCodeToString(keyCode)
    return raw.removePrefix("KEYCODE_")
  }
}
