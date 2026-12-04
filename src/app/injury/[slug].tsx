import { Link, Stack, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { Screen } from '@/components/screen';
import { LoadStatus } from '@/components/status';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useApi, useReloadOnFocus } from '@/hooks/use-api';
import { bodyPartName } from '@/lib/body-parts';
import type { Injury } from '@/lib/types';

export default function InjuryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data: injury, loading, error, reload } = useApi<Injury>(`/api/injuries/${encodeURIComponent(slug)}`);
  useReloadOnFocus(reload);

  return (
    <Screen>
      <Stack.Screen options={{ title: injury?.name ?? 'Injury' }} />
      <LoadStatus loading={loading} error={error} />
      {injury && (
        <>
          <ThemedText type="subtitle">{injury.name}</ThemedText>
          <View style={styles.tags}>
            {injury.bodyParts.map((bp) => (
              <Link key={bp} href={{ pathname: '/body/[slug]', params: { slug: bp } }}>
                <ThemedText type="linkPrimary">{bodyPartName(bp)}</ThemedText>
              </Link>
            ))}
          </View>
          <ThemedText>{injury.summary}</ThemedText>

          <ThemedView type="backgroundElement" style={[styles.card, styles.redFlags]}>
            <ThemedText type="smallBold">🚩 See a doctor if…</ThemedText>
            <ThemedText type="small">{injury.redFlags}</ThemedText>
          </ThemedView>

          <Section title="Symptoms">{injury.symptoms}</Section>
          <Section title="Causes">{injury.causes}</Section>

          <ThemedText type="smallBold" style={styles.heading}>
            Rehab
          </ThemedText>
          {injury.rehab.map((phase, i) => (
            <ThemedView key={phase.title} type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold">
                {i + 1}. {phase.title}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {phase.goal}
              </ThemedText>
              {phase.exercises.map((ex) => (
                <ThemedText key={ex} type="small">
                  • {ex}
                </ThemedText>
              ))}
            </ThemedView>
          ))}

          <Section title="Prevention">{injury.prevention}</Section>
          {injury.sports.length > 0 && <Section title="Common in">{injury.sports.join(', ')}</Section>}
          <Disclaimer />
          <Link href={{ pathname: '/admin', params: { slug: injury.slug } }}>
            <ThemedText type="small" themeColor="textSecondary">
              Edit this injury
            </ThemedText>
          </Link>
        </>
      )}
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <ThemedText type="smallBold" style={styles.heading}>
        {title}
      </ThemedText>
      <ThemedText>{children}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  section: { gap: Spacing.one },
  heading: { fontSize: 18, lineHeight: 26 },
  card: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.one },
  redFlags: { borderLeftWidth: 4, borderLeftColor: '#E5484D' },
});
