import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing, TopTabInset } from '@/constants/theme';
import { getJson } from '@/lib/api';
import type { BodyPart } from '@/lib/types';

// Temporary home screen: lists body regions from the API.
// Replaced by the tappable body map in milestone 3.
export default function HomeScreen() {
  const [parts, setParts] = useState<BodyPart[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<BodyPart[]>('/api/body-parts')
      .then(setParts)
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title">Movement Revival</ThemedText>
        <ThemedText themeColor="textSecondary">Where does it hurt?</ThemedText>

        {error && <ThemedText>Couldn&apos;t load body parts: {error}</ThemedText>}
        {!parts && !error && <ActivityIndicator />}
        {parts && (
          <FlatList
            data={parts}
            keyExtractor={(p) => p.slug}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <ThemedView type="backgroundElement" style={styles.row}>
                <ThemedText>{item.name}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {item.view}
                </ThemedText>
              </ThemedView>
            )}
          />
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row', justifyContent: 'center', paddingTop: TopTabInset },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    gap: Spacing.two,
  },
  list: { gap: Spacing.two, paddingVertical: Spacing.three, paddingBottom: BottomTabInset + Spacing.six },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
});
