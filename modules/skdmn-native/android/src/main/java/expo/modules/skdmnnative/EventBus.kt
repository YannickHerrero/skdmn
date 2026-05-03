package expo.modules.skdmnnative

object EventBus {
  @Volatile
  var onKeyCaptured: ((keyCode: Int, keyLabel: String, modifiers: List<String>) -> Unit)? = null

  @Volatile
  var onDaemonStateChanged: ((enabled: Boolean) -> Unit)? = null
}
