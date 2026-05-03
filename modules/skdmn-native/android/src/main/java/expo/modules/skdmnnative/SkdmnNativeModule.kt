package expo.modules.skdmnnative

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SkdmnNativeModule : Module() {
  private val context get() = appContext.reactContext
    ?: throw IllegalStateException("React context unavailable")

  override fun definition() = ModuleDefinition {
    Name("SkdmnNative")
    Events("onKeyCaptured", "onDaemonStateChanged")

    Function("getBindings") {
      BindingsStore.getBindings(context).map { it.toMap() }
    }

    Function("setBindings") { bindings: List<Map<String, Any?>> ->
      BindingsStore.setBindings(context, bindings.map { Binding.fromMap(it) })
    }

    Function("getModifier") {
      BindingsStore.getModifier(context)
    }

    Function("setModifier") { modifier: String ->
      BindingsStore.setModifier(context, modifier)
    }

    Function("getInstalledApps") {
      PackageQuery.listLaunchableApps(context)
    }

    AsyncFunction("isAccessibilityEnabled") {
      AccessibilityHelper.isEnabled(context)
    }

    Function("openAccessibilitySettings") {
      AccessibilityHelper.openSettings(context)
    }
  }
}
