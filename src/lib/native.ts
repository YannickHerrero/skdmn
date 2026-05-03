import SkdmnNative from '../../modules/skdmn-native';
import type {
  Binding,
  CapturedKey,
  DaemonState,
  InstalledApp,
  Modifier,
} from '../../modules/skdmn-native';

export type { Binding, CapturedKey, DaemonState, InstalledApp, Modifier };

export const native = {
  getInstalledApps(): InstalledApp[] {
    return SkdmnNative.getInstalledApps();
  },

  isAccessibilityEnabled(): Promise<boolean> {
    return SkdmnNative.isAccessibilityEnabled();
  },

  openAccessibilitySettings(): void {
    SkdmnNative.openAccessibilitySettings();
  },

  getBindings(): Binding[] {
    return SkdmnNative.getBindings();
  },

  setBindings(bindings: Binding[]): void {
    SkdmnNative.setBindings(bindings);
  },

  getModifier(): Modifier {
    return SkdmnNative.getModifier();
  },

  setModifier(modifier: Modifier): void {
    SkdmnNative.setModifier(modifier);
  },

  isDaemonEnabled(): boolean {
    return SkdmnNative.isDaemonEnabled();
  },

  setDaemonEnabled(enabled: boolean): void {
    SkdmnNative.setDaemonEnabled(enabled);
  },

  startKeyCapture(): void {
    SkdmnNative.startKeyCapture();
  },

  cancelKeyCapture(): void {
    SkdmnNative.cancelKeyCapture();
  },

  onKeyCaptured(handler: (key: CapturedKey) => void) {
    return SkdmnNative.addListener('onKeyCaptured', handler);
  },

  onDaemonStateChanged(handler: (state: DaemonState) => void) {
    return SkdmnNative.addListener('onDaemonStateChanged', handler);
  },
};
