import { NativeModule, requireNativeModule } from 'expo';

import type {
  Binding,
  InstalledApp,
  Modifier,
  SkdmnNativeModuleEvents,
} from './SkdmnNative.types';

declare class SkdmnNativeModule extends NativeModule<SkdmnNativeModuleEvents> {
  getInstalledApps(): InstalledApp[];
  isAccessibilityEnabled(): Promise<boolean>;
  openAccessibilitySettings(): void;

  getBindings(): Binding[];
  setBindings(bindings: Binding[]): void;

  getModifier(): Modifier;
  setModifier(modifier: Modifier): void;

  isDaemonEnabled(): boolean;
  setDaemonEnabled(enabled: boolean): void;

  startKeyCapture(): void;
  cancelKeyCapture(): void;
}

export default requireNativeModule<SkdmnNativeModule>('SkdmnNative');
