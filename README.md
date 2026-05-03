# skdmn

Bind hardware keyboard shortcuts to launch installed Android apps. The daemon runs headless via an `AccessibilityService` — once configured, it works without the app being open.

Built with Expo SDK 55, React Native 0.83, and a local Kotlin Expo Module. Sideload-only.

## Features

- Bind any **modifier + key** combo (e.g. `Alt+B`, `Ctrl+Shift+L`) to any installed app.
- In-app key capture: tap "Add binding," press the combo, pick the target app.
- **Headless daemon** — works independent of the JS runtime via `AccessibilityService.onKeyEvent`.
- Persistent foreground-service notification with a one-tap disable action.
- Per-binding modifier sets, plus a global "preferred modifier" hint in settings.
- All state persists in Android `SharedPreferences` — single source of truth shared by JS and the native service.

## Requirements

- Android device with a **hardware keyboard** (USB, Bluetooth, or built-in).
- Android 10+ recommended; Android 14+ fully supported (foreground service `specialUse` type).
- An [Expo](https://expo.dev) account for builds and OTA updates.

## Project layout

```
.
├── app.json                                 # Expo config + skdmn plugin entry
├── eas.json                                 # development / preview / production profiles
├── modules/skdmn-native/                    # Local Expo Module
│   ├── plugin.js                            # Config plugin (manifest + xml resource)
│   ├── index.ts                             # JS surface
│   └── android/src/main/java/expo/modules/skdmnnative/
│       ├── SkdmnNativeModule.kt             # Module() definition
│       ├── BindingsStore.kt                 # SharedPreferences persistence
│       ├── PackageQuery.kt                  # List + launch installed apps
│       ├── AccessibilityHelper.kt           # Detect / open a11y settings
│       ├── KeyDaemonService.kt              # AccessibilityService.onKeyEvent
│       ├── KeyMatching.kt                   # Modifier-bit math
│       ├── DaemonForegroundService.kt       # Persistent notification (specialUse)
│       ├── ToggleReceiver.kt                # Notification quick-toggle
│       └── EventBus.kt                      # Service ↔ module callbacks
└── src/
    ├── lib/{native,store}.ts                # Typed wrapper + zustand store
    ├── app/                                 # expo-router file-based routes
    │   ├── _layout.tsx
    │   ├── index.tsx                        # Home (list + toggle + a11y banner)
    │   ├── settings.tsx                     # Modifier preference + a11y link
    │   └── binding/{new,[id]}.tsx           # Capture flow + edit
    └── components/                          # KeyCapture, AppPicker, themed primitives
```

## Setup

```bash
pnpm install
```

That's it for dependency setup. Native code is built on EAS — there's no local Gradle step.

## Build (EAS)

```bash
# First-time, link to your EAS project (adds extra.eas.projectId to app.json)
eas init

# Configure EAS Update (adds updates.url, native config)
eas update:configure

# Development build — installable APK with the Expo dev-client
eas build --profile development --platform android
```

Three profiles are wired in `eas.json`:

| Profile       | Output | Channel       | Use                                          |
|---------------|--------|---------------|----------------------------------------------|
| `development` | APK    | `development` | Dev client; pair with `expo start`           |
| `preview`     | APK    | `preview`     | Standalone preview build (no Metro needed)   |
| `production`  | APK    | `production`  | Sideload distribution                         |

## Run

```bash
# Install the dev-client APK on your device, then:
pnpm dlx expo start
```

Open the dev client and point it at the Metro instance. The app loads.

### First-run on device

1. Open skdmn.
2. Toggle the daemon **ON** — Android will prompt for `POST_NOTIFICATIONS` (allow).
3. Tap the orange banner at the top → Android Settings → Accessibility → enable **skdmn**.
4. Back in skdmn, tap **Add binding**, press your shortcut, pick the target app.
5. Press the shortcut anywhere — the bound app launches.

## OTA updates

Once `eas update:configure` is done, ship JS-only changes without rebuilding:

```bash
pnpm run update:dev "fix capture animation"
pnpm run update:preview "tweak app picker layout"
pnpm run update:production "v1.0.1"
```

Updates are scoped by **channel** (each profile in `eas.json` has its own) and gated by **`runtimeVersion`** (set to `fingerprint`). If you change native code (Kotlin module, manifest entries, native deps) the fingerprint changes and you need a fresh `eas build` — JS-only changes ship via `update`.

## How key interception works

Android's `AccessibilityService` is the only public API that can observe global hardware key events while the app is in the background. skdmn declares a service with:

- `android:canRequestFilterKeyEvents="true"` (in the XML config)
- `flagRequestFilterKeyEvents` accessibility flag
- `BIND_ACCESSIBILITY_SERVICE` permission

`onKeyEvent(KeyEvent)` is invoked on every hardware key press. The daemon:

1. Filters out modifier-only presses, key-up events, and repeats.
2. Looks up bindings in `SharedPreferences` (the same store the JS UI writes to).
3. If the modifiers + keycode match a binding, fires a launch intent and **returns `true`** to consume the event.
4. Otherwise returns `false` and lets the event propagate normally.

Because the service is process-bound to the app and reads from the same `SharedPreferences` file, JS-side edits to bindings are immediately visible to the native service — no IPC, no syncing.

## Configuration plugin

`modules/skdmn-native/plugin.js` is a single-file config plugin that injects, on every `expo prebuild`:

- `<uses-permission>`: `QUERY_ALL_PACKAGES`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `POST_NOTIFICATIONS`
- A `<queries>` element so app enumeration works on stricter devices
- The `KeyDaemonService` `<service>` entry with intent-filter and a11y meta-data
- A generated `res/xml/skdmn_accessibility_service.xml`
- The `DaemonForegroundService` `<service>` with `foregroundServiceType="specialUse"` and the required `<property>`
- The `ToggleReceiver` `<receiver>` for the notification quick-toggle
- A `skdmn_a11y_description` string in `strings.xml`

Everything that ships with the module is co-located with it — adding the plugin to a new project only requires copying `modules/skdmn-native/` and registering the plugin in `app.json`.

## Why sideload-only?

`QUERY_ALL_PACKAGES` is restricted on Google Play unless your app's *core* purpose is app discovery. skdmn's purpose qualifies, but the policy review process is heavy. Sideload distribution avoids it entirely and is the natural fit for a power-user utility.

## Stack

- [Expo SDK 55](https://expo.dev/changelog/sdk-55) (RN 0.83, React 19.2, New Architecture)
- [Expo Router](https://docs.expo.dev/router/introduction/) (file-based routing, typed routes)
- [Zustand](https://github.com/pmndrs/zustand) for UI state
- [Kotlin](https://kotlinlang.org/) for the native module + services
- [pnpm](https://pnpm.io/) as the package manager

## License

MIT
