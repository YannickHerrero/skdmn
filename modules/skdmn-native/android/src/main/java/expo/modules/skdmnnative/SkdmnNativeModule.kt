package expo.modules.skdmnnative

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SkdmnNativeModule : Module() {
  private val context get() = appContext.reactContext
    ?: throw IllegalStateException("React context unavailable")

  override fun definition() = ModuleDefinition {
    Name("SkdmnNative")
    Events("onKeyCaptured", "onDaemonStateChanged")

    OnCreate {
      EventBus.onKeyCaptured = { keyCode, keyLabel, modifiers ->
        sendEvent(
          "onKeyCaptured",
          mapOf(
            "keyCode" to keyCode,
            "keyLabel" to keyLabel,
            "modifiers" to modifiers,
          ),
        )
      }
      EventBus.onDaemonStateChanged = { enabled ->
        sendEvent("onDaemonStateChanged", mapOf("enabled" to enabled))
      }
    }

    OnDestroy {
      EventBus.onKeyCaptured = null
      EventBus.onDaemonStateChanged = null
    }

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

    Function("startKeyCapture") {
      BindingsStore.setCaptureMode(context, true)
    }

    Function("cancelKeyCapture") {
      BindingsStore.setCaptureMode(context, false)
    }

    Function("isDaemonEnabled") {
      BindingsStore.isDaemonEnabled(context)
    }

    Function("setDaemonEnabled") { enabled: Boolean ->
      BindingsStore.setDaemonEnabled(context, enabled)
      if (enabled) {
        DaemonForegroundService.start(context)
      } else {
        DaemonForegroundService.stop(context)
      }
      EventBus.onDaemonStateChanged?.invoke(enabled)
    }
  }
}
