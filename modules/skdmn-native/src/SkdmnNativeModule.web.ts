import { registerWebModule, NativeModule } from 'expo';

import { ChangeEventPayload } from './SkdmnNative.types';

type SkdmnNativeModuleEvents = {
  onChange: (params: ChangeEventPayload) => void;
}

class SkdmnNativeModule extends NativeModule<SkdmnNativeModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
};

export default registerWebModule(SkdmnNativeModule, 'SkdmnNativeModule');
