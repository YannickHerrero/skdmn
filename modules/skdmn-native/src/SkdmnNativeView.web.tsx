import * as React from 'react';

import { SkdmnNativeViewProps } from './SkdmnNative.types';

export default function SkdmnNativeView(props: SkdmnNativeViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
