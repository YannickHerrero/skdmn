import { useEffect, useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { native } from '@/lib/native';
import type { InstalledApp } from '@/lib/native';

type Props = {
  selectedPackage?: string;
  onPick: (app: InstalledApp) => void;
};

export function AppPicker({ selectedPackage, onPick }: Props) {
  const theme = useTheme();
  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setApps(native.getInstalledApps());
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter(
      (a) => a.label.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q),
    );
  }, [apps, query]);

  return (
    <View style={styles.container}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search apps"
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.search,
          { backgroundColor: theme.backgroundElement, color: theme.text },
        ]}
      />
      <FlatList
        data={filtered}
        keyExtractor={(a) => a.packageName}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={{ height: Spacing.one }} />}
        renderItem={({ item }) => {
          const selected = item.packageName === selectedPackage;
          return (
            <Pressable
              onPress={() => onPick(item)}
              style={[
                styles.row,
                {
                  backgroundColor: selected ? theme.backgroundSelected : theme.backgroundElement,
                },
              ]}
            >
              {item.iconBase64 ? (
                <Image
                  source={{ uri: `data:image/png;base64,${item.iconBase64}` }}
                  style={styles.icon}
                />
              ) : (
                <View style={[styles.icon, { backgroundColor: theme.backgroundSelected }]} />
              )}
              <View style={{ flex: 1 }}>
                <ThemedText type="default">{item.label}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {item.packageName}
                </ThemedText>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: Spacing.two },
  search: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.two,
    borderRadius: Spacing.two,
    gap: Spacing.two,
  },
  icon: { width: 40, height: 40, borderRadius: 8 },
});
