import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip, ChipRow } from '@/components/chip';
import { Field } from '@/components/field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { sendJson } from '@/lib/api';
import { setMe, useMe } from '@/lib/me';
import type { Person } from '@/lib/types';

/** "Who are you?" — pick an existing name or add yours. Shows a compact "You: X (change)" once picked. */
export function NamePicker() {
  const me = useMe();
  const [changing, setChanging] = useState(false);
  const { data: people } = useApi<Person[]>(me && !changing ? null : '/api/people');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (me && !changing) {
    return (
      <View style={styles.row}>
        <ThemedText type="small" themeColor="textSecondary">
          You: <ThemedText type="smallBold">{me.name}</ThemedText>
        </ThemedText>
        <ThemedText type="linkPrimary" onPress={() => setChanging(true)}>
          change
        </ThemedText>
      </View>
    );
  }

  const pick = (p: Pick<Person, 'id' | 'name'>) => {
    setMe({ id: p.id, name: p.name });
    setChanging(false);
  };

  const add = async () => {
    setBusy(true);
    setError(null);
    try {
      pick(await sendJson<Person>('/api/people', 'POST', { name }));
      setName('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView type="backgroundElement" style={styles.box}>
      <ThemedText type="smallBold">Who are you?</ThemedText>
      {!!people?.length && (
        <ChipRow>
          {people.map((p) => (
            <Chip key={p.id} label={p.name} on={me?.id === p.id} onPress={() => pick(p)} />
          ))}
        </ChipRow>
      )}
      <Field
        label={people?.length ? 'Not listed? Add your name' : 'Your name'}
        value={name}
        onChangeText={setName}
        onSubmitEditing={add}
        style={styles.input}
      />
      {error && (
        <ThemedText type="small" style={styles.error}>
          {error}
        </ThemedText>
      )}
      <Button title="Add me" variant="secondary" onPress={add} loading={busy} disabled={!name.trim()} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.two, alignItems: 'baseline' },
  box: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.two },
  input: { borderWidth: StyleSheet.hairlineWidth, borderColor: '#8885' },
  error: { color: '#E5484D' },
});
