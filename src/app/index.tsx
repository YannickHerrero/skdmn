import { Link, Stack, useRouter, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import {
  FlatList,
  PermissionsAndroid,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { native } from '@/lib/native';
import { useStore } from '@/lib/store';
import type { Binding } from '@/lib/native';

function describeShortcut(b: Binding): string {
  return [...b.modifiers, b.keyLabel].join(' + ');
}

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const bindings = useStore((s) => s.bindings);
  const daemonEnabled = useStore((s) => s.daemonEnabled);
  const accessibilityEnabled = useStore((s) => s.accessibilityEnabled);
  const setDaemonEnabled = useStore((s) => s.setDaemonEnabled);
  const deleteBinding = useStore((s) => s.deleteBinding);
  const refreshAccessibility = useStore((s) => s.refreshAccessibility);

  useFocusEffect(
    useCallback(() => {
      refreshAccessibility();
    }, [refreshAccessibility]),
  );

  const handleToggleDaemon = useCallback(
    async (enabled: boolean) => {
      if (enabled && Platform.OS === 'android' && Platform.Version >= 33) {
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      }
      setDaemonEnabled(enabled);
    },
    [setDaemonEnabled],
  );

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/settings" asChild>
              <TouchableOpacity hitSlop={12}>
                <ThemedText type="link" themeColor="textSecondary">
                  Settings
                </ThemedText>
              </TouchableOpacity>
            </Link>
          ),
        }}
      />
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        {!accessibilityEnabled && (
          <Pressable
            onPress={() => native.openAccessibilitySettings()}
            style={[styles.banner, { backgroundColor: '#FFE7B3' }]}
          >
            <ThemedText type="smallBold" themeColor="text" style={{ color: '#1F1300' }}>
              Accessibility service disabled
            </ThemedText>
            <ThemedText type="small" style={{ color: '#1F1300' }}>
              Tap to open Android settings and enable “skdmn”.
            </ThemedText>
          </Pressable>
        )}

        <View style={[styles.toggleRow, { backgroundColor: theme.backgroundElement }]}>
          <View style={{ flex: 1 }}>
            <ThemedText type="default">Daemon</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {daemonEnabled ? 'Listening for shortcuts' : 'Disabled — shortcuts ignored'}
            </ThemedText>
          </View>
          <Switch value={daemonEnabled} onValueChange={handleToggleDaemon} />
        </View>

        <FlatList
          data={bindings}
          keyExtractor={(b) => b.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.two }} />}
          ListEmptyComponent={
            <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
              No bindings yet. Add one to get started.
            </ThemedText>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/binding/${item.id}`)}
              style={[styles.row, { backgroundColor: theme.backgroundElement }]}
            >
              <View style={{ flex: 1 }}>
                <ThemedText type="default">{describeShortcut(item)}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {item.appLabel}
                </ThemedText>
              </View>
              <TouchableOpacity
                onPress={() => deleteBinding(item.id)}
                hitSlop={12}
                style={styles.deleteBtn}
              >
                <ThemedText type="small" themeColor="textSecondary">
                  Delete
                </ThemedText>
              </TouchableOpacity>
            </Pressable>
          )}
        />

        <TouchableOpacity
          onPress={() => router.push('/binding/new')}
          style={[styles.addBtn, { backgroundColor: theme.text }]}
        >
          <ThemedText type="smallBold" style={{ color: theme.background }}>
            Add binding
          </ThemedText>
        </TouchableOpacity>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: {
    flex: 1,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  banner: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: Spacing.two,
    gap: Spacing.three,
  },
  listContent: {
    paddingTop: Spacing.one,
    paddingBottom: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: Spacing.two,
    gap: Spacing.three,
  },
  deleteBtn: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  addBtn: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
});
