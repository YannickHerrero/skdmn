import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { AppPicker } from '@/components/app-picker';
import { KeyCapture } from '@/components/key-capture';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/lib/store';
import type { CapturedKey } from '@/lib/native';

type Mode = 'view' | 'capture';

export default function EditBindingScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bindings = useStore((s) => s.bindings);
  const updateBinding = useStore((s) => s.updateBinding);
  const deleteBinding = useStore((s) => s.deleteBinding);

  const binding = useMemo(() => bindings.find((b) => b.id === id), [bindings, id]);
  const [mode, setMode] = useState<Mode>('view');

  if (!binding) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="default">Binding not found.</ThemedText>
      </ThemedView>
    );
  }

  const handleCaptured = (key: CapturedKey) => {
    updateBinding(binding.id, {
      modifiers: key.modifiers,
      keyCode: key.keyCode,
      keyLabel: key.keyLabel,
    });
    setMode('view');
  };

  return (
    <ThemedView style={styles.container}>
      {mode === 'capture' ? (
        <KeyCapture onCaptured={handleCaptured} />
      ) : (
        <View style={{ flex: 1, gap: Spacing.three }}>
          <View style={[styles.summary, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="small" themeColor="textSecondary">
              Shortcut
            </ThemedText>
            <ThemedText type="subtitle">
              {[...binding.modifiers, binding.keyLabel].join(' + ')}
            </ThemedText>
            <TouchableOpacity onPress={() => setMode('capture')} hitSlop={8}>
              <ThemedText type="link" themeColor="textSecondary">
                Change shortcut
              </ThemedText>
            </TouchableOpacity>
          </View>

          <ThemedText type="default">Target app</ThemedText>

          <AppPicker
            selectedPackage={binding.packageName}
            onPick={(app) => {
              updateBinding(binding.id, {
                packageName: app.packageName,
                appLabel: app.label,
              });
              router.back();
            }}
          />

          <TouchableOpacity
            onPress={() => {
              deleteBinding(binding.id);
              router.back();
            }}
            style={styles.deleteBtn}
          >
            <ThemedText type="smallBold" style={{ color: '#c1462a' }}>
              Delete binding
            </ThemedText>
          </TouchableOpacity>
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
  deleteBtn: {
    padding: Spacing.three,
    alignItems: 'center',
  },
});
