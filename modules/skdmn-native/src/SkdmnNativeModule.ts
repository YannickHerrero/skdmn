import { NativeModule, requireNativeModule } from 'expo';

import { SkdmnNativeModuleEvents } from './SkdmnNative.types';

declare class SkdmnNativeModule extends NativeModule<SkdmnNativeModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<SkdmnNativeModule>('SkdmnNative');
