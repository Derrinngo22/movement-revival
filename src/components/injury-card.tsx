import { Link } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { bodyPartName } from '@/lib/body-parts';
import type { InjurySummary } from '@/lib/types';

export function InjuryCard({ injury }: { injury: InjurySummary }) {
  return (
    <Link href={{ pathname: '/injury/[slug]', params: { slug: injury.slug } }} asChild>
      <Pressable style={({ pressed }) => pressed && styles.pressed}>
        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold" style={styles.name}>
            {injury.name}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
            {injury.summary}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {injury.bodyParts.map(bodyPartName).join(' · ')}
          </ThemedText>
        </ThemedView>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.one },
  name: { fontSize: 16 },
  pressed: { opacity: 0.7 },
});
