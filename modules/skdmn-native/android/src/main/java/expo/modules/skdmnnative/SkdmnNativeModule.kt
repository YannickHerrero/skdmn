package expo.modules.skdmnnative

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SkdmnNativeModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SkdmnNative")
    Events("onKeyCaptured", "onDaemonStateChanged")
  }
}
