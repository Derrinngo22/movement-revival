import { Link } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, TopTabInset } from '@/constants/theme';
import { BODY_PARTS } from '@/data/body-parts';

const SORTED = [...BODY_PARTS].sort((a, b) => a.name.localeCompare(b.name));

// Temporary home screen: A–Z body regions. Replaced by the tappable body map in milestone 3.
export default function HomeScreen() {
  return (
    <Screen topInset={TopTabInset}>
      <ThemedText type="title">Movement Revival</ThemedText>
      <ThemedText themeColor="textSecondary">Where does it hurt?</ThemedText>
      <ThemedView style={styles.grid}>
        {SORTED.map((part) => (
          <Link key={part.slug} href={{ pathname: '/body/[slug]', params: { slug: part.slug } }} asChild>
            <Pressable style={({ pressed }) => [styles.cell, pressed && styles.pressed]}>
              <ThemedView type="backgroundElement" style={styles.chip}>
                <ThemedText>{part.name}</ThemedText>
              </ThemedView>
            </Pressable>
          </Link>
        ))}
      </ThemedView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  cell: { flexGrow: 1, flexBasis: '40%' },
  chip: { paddingVertical: Spacing.three, paddingHorizontal: Spacing.three, borderRadius: Spacing.three },
  pressed: { opacity: 0.7 },
});
