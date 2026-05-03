import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { native } from '@/lib/native';
import type { CapturedKey } from '@/lib/native';

type Props = {
  onCaptured: (key: CapturedKey) => void;
};

export function KeyCapture({ onCaptured }: Props) {
  const theme = useTheme();
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    native.startKeyCapture();
    const sub = native.onKeyCaptured((key) => {
      setWaiting(false);
      onCaptured(key);
    });
    return () => {
      native.cancelKeyCapture();
      sub.remove();
    };
  }, [onCaptured]);

  return (
    <View style={[styles.box, { backgroundColor: theme.backgroundElement }]}>
      <ThemedText type="subtitle" style={{ textAlign: 'center' }}>
        Press your shortcut
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
        Hold modifier(s) (Alt, Ctrl, Shift, Meta) + a key on a hardware keyboard.
      </ThemedText>
      {waiting && <ActivityIndicator />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: Spacing.four,
    borderRadius: Spacing.two,
    gap: Spacing.three,
    alignItems: 'center',
  },
});
