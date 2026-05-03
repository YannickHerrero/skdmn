import { requireNativeView } from 'expo';
import * as React from 'react';

import { SkdmnNativeViewProps } from './SkdmnNative.types';

const NativeView: React.ComponentType<SkdmnNativeViewProps> =
  requireNativeView('SkdmnNative');

export default function SkdmnNativeView(props: SkdmnNativeViewProps) {
  return <NativeView {...props} />;
}
