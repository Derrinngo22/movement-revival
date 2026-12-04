import { Link, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ACCENT, BodyMap } from '@/components/body-map';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, TopTabInset } from '@/constants/theme';
import { BODY_PARTS } from '@/data/body-parts';
import { useApi } from '@/hooks/use-api';
import type { BodyView, InjurySummary } from '@/lib/types';

const SORTED = [...BODY_PARTS].sort((a, b) => a.name.localeCompare(b.name));

export default function HomeScreen() {
  const [view, setView] = useState<BodyView>('front');
  const { width } = useWindowDimensions();
  // width is 0 during server rendering on web, so fall back to the max size.
  const mapWidth = width > 0 ? Math.min(width - Spacing.four * 2, 240) : 240;

  // Tint regions that have injuries. If this fails the map still works, just untinted.
  const { data } = useApi<InjurySummary[]>('/api/injuries');
  const withInjuries = useMemo(() => new Set(data?.flatMap((i) => i.bodyParts)), [data]);

  const open = (slug: string) => router.push({ pathname: '/body/[slug]', params: { slug } });

  return (
    <Screen topInset={TopTabInset}>
      <ThemedText type="title">Movement Revival</ThemedText>
      <ThemedText themeColor="textSecondary">Where does it hurt? Tap a spot on the body.</ThemedText>

      <ThemedView type="backgroundElement" style={styles.toggle}>
        {(['front', 'back'] as const).map((v) => (
          <Pressable
            key={v}
            onPress={() => setView(v)}
            style={styles.toggleItem}
            accessibilityRole="button"
            accessibilityState={{ selected: view === v }}>
            <ThemedView
              type={view === v ? 'backgroundSelected' : 'backgroundElement'}
              style={styles.togglePill}>
              <ThemedText type="smallBold" themeColor={view === v ? 'text' : 'textSecondary'}>
                {v === 'front' ? 'Front' : 'Back'}
              </ThemedText>
            </ThemedView>
          </Pressable>
        ))}
      </ThemedView>

      <BodyMap view={view} width={mapWidth} withInjuries={withInjuries} onSelect={open} />

      <View style={styles.legend}>
        <View style={[styles.dot, { backgroundColor: `${ACCENT}55` }]} />
        <ThemedText type="small" themeColor="textSecondary">
          Has injuries in the library
        </ThemedText>
      </View>

      <ThemedText type="smallBold" style={styles.listHeading}>
        Or pick from the list
      </ThemedText>
      <View style={styles.grid}>
        {SORTED.map((part) => (
          <Link key={part.slug} href={{ pathname: '/body/[slug]', params: { slug: part.slug } }} asChild>
            <Pressable style={({ pressed }) => pressed && styles.pressed}>
              <ThemedView type="backgroundElement" style={styles.chip}>
                <ThemedText type="small">{part.name}</ThemedText>
              </ThemedView>
            </Pressable>
          </Link>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    alignSelf: 'center',
    padding: Spacing.one,
    borderRadius: Spacing.four,
  },
  toggleItem: { minWidth: 96 },
  togglePill: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.four,
  },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  dot: { width: 12, height: 12, borderRadius: 6 },
  listHeading: { marginTop: Spacing.three },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: { paddingVertical: Spacing.two, paddingHorizontal: Spacing.three, borderRadius: Spacing.four },
  pressed: { opacity: 0.7 },
});
