import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { AppPicker } from '@/components/app-picker';
import { KeyCapture } from '@/components/key-capture';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/lib/store';
import type { CapturedKey } from '@/lib/native';

export default function NewBindingScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [captured, setCaptured] = useState<CapturedKey | null>(null);
  const addBinding = useStore((s) => s.addBinding);

  return (
    <ThemedView style={styles.container}>
      {!captured ? (
        <KeyCapture onCaptured={setCaptured} />
      ) : (
        <View style={{ flex: 1, gap: Spacing.three }}>
          <View style={[styles.summary, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="small" themeColor="textSecondary">
              Shortcut
            </ThemedText>
            <ThemedText type="subtitle">
              {[...captured.modifiers, captured.keyLabel].join(' + ')}
            </ThemedText>
            <TouchableOpacity onPress={() => setCaptured(null)} hitSlop={8}>
              <ThemedText type="link" themeColor="textSecondary">
                Re-capture
              </ThemedText>
            </TouchableOpacity>
          </View>

          <ThemedText type="default">Pick the app to launch</ThemedText>

          <AppPicker
            onPick={(app) => {
              addBinding({
                modifiers: captured.modifiers,
                keyCode: captured.keyCode,
                keyLabel: captured.keyLabel,
                packageName: app.packageName,
                appLabel: app.label,
              });
              router.back();
            }}
          />
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  summary: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
    gap: Spacing.one,
  },
});
