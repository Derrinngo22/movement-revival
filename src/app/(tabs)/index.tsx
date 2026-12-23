import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chip, ChipRow } from '@/components/chip';
import { LogCard } from '@/components/log-card';
import { NamePicker } from '@/components/name-picker';
import { Screen } from '@/components/screen';
import { LoadStatus } from '@/components/status';
import { ThemedText } from '@/components/themed-text';
import { Spacing, TopTabInset } from '@/constants/theme';
import { useApi, useReloadOnFocus } from '@/hooks/use-api';
import type { LogSummary, Person } from '@/lib/types';

export default function FriendsScreen() {
  const [personId, setPersonId] = useState<number | null>(null);
  const people = useApi<Person[]>('/api/people');
  const logs = useApi<LogSummary[]>(`/api/logs${personId ? `?person=${personId}` : ''}`);
  useReloadOnFocus(logs.reload);
  useReloadOnFocus(people.reload);

  const open = logs.data?.filter((l) => l.status !== 'recovered') ?? [];
  const recovered = logs.data?.filter((l) => l.status === 'recovered') ?? [];

  return (
    <Screen topInset={TopTabInset}>
      <View style={styles.header}>
        <ThemedText type="title">Friends</ThemedText>
        <Link href="/log/new" asChild>
          <Pressable accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
            <ThemedText type="linkPrimary">+ Log injury</ThemedText>
          </Pressable>
        </Link>
      </View>
      <NamePicker />

      {!!people.data?.length && (
        <ChipRow>
          <Chip label="Everyone" on={personId === null} onPress={() => setPersonId(null)} />
          {people.data.map((p) => (
            <Chip
              key={p.id}
              label={p.openLogs ? `${p.name} (${p.openLogs})` : p.name}
              on={personId === p.id}
              onPress={() => setPersonId(p.id)}
            />
          ))}
        </ChipRow>
      )}

      <LoadStatus loading={logs.loading && !logs.data} error={logs.error} />
      {logs.data?.length === 0 && (
        <ThemedText themeColor="textSecondary">
          Nobody has logged an injury yet. Lucky you. Tap “+ Log injury” when someone gets hurt.
        </ThemedText>
      )}

      {open.length > 0 && <ThemedText type="smallBold">Hurt right now</ThemedText>}
      {open.map((l) => (
        <LogCard key={l.id} log={l} showPerson={personId === null} />
      ))}
      {recovered.length > 0 && (
        <ThemedText type="smallBold" style={styles.section}>
          Recovered
        </ThemedText>
      )}
      {recovered.map((l) => (
        <LogCard key={l.id} log={l} showPerson={personId === null} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pressed: { opacity: 0.6 },
  section: { marginTop: Spacing.three },
});
