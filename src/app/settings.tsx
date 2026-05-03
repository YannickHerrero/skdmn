import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { native } from '@/lib/native';
import { useStore } from '@/lib/store';
import type { Modifier } from '@/lib/native';

const MODIFIERS: Modifier[] = ['ALT', 'CTRL', 'SHIFT', 'META'];

export default function SettingsScreen() {
  const theme = useTheme();
  const modifier = useStore((s) => s.modifier);
  const setModifier = useStore((s) => s.setModifier);
  const accessibilityEnabled = useStore((s) => s.accessibilityEnabled);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={{ gap: Spacing.two }}>
          <ThemedText type="small" themeColor="textSecondary">
            DEFAULT MODIFIER
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Suggested when capturing a new shortcut. Existing bindings keep whatever modifier they
            were created with.
          </ThemedText>
          <View style={{ gap: Spacing.one }}>
            {MODIFIERS.map((m) => {
              const selected = m === modifier;
              return (
                <TouchableOpacity
                  key={m}
                  onPress={() => setModifier(m)}
                  style={[
                    styles.option,
                    {
                      backgroundColor: selected
                        ? theme.backgroundSelected
                        : theme.backgroundElement,
                    },
                  ]}
                >
                  <ThemedText type="default">{m}</ThemedText>
                  {selected && (
                    <ThemedText type="smallBold" themeColor="textSecondary">
                      Selected
                    </ThemedText>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={{ gap: Spacing.two }}>
          <ThemedText type="small" themeColor="textSecondary">
            ACCESSIBILITY SERVICE
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            skdmn intercepts hardware keyboard events through Android&apos;s accessibility service.
            It must be enabled by you in Settings → Accessibility.
          </ThemedText>
          <TouchableOpacity
            onPress={() => native.openAccessibilitySettings()}
            style={[styles.option, { backgroundColor: theme.backgroundElement }]}
          >
            <ThemedText type="default">Open accessibility settings</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {accessibilityEnabled ? 'Currently enabled' : 'Currently disabled'}
            </ThemedText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.four,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: Spacing.two,
    gap: Spacing.two,
  },
});
