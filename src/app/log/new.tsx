import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { Chip, ChipRow } from '@/components/chip';
import { Field } from '@/components/field';
import { NamePicker } from '@/components/name-picker';
import { MonthPicker } from '@/components/month-picker';
import { Checkbox, PainPicker } from '@/components/pain';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { BODY_PARTS } from '@/data/body-parts';
import { useApi } from '@/hooks/use-api';
import { ApiError, getJson, sendJson } from '@/lib/api';
import { thisMonth } from '@/lib/dates';
import type { LogInput } from '@/lib/log-schema';
import { useMe } from '@/lib/me';
import type { InjuryLog, InjurySummary } from '@/lib/types';

const SORTED_PARTS = [...BODY_PARTS].sort((a, b) => a.name.localeCompare(b.name));

type Form = Omit<LogInput, 'personId'>;
const EMPTY: Form = {
  title: '',
  bodyPart: '',
  injurySlug: null,
  pain: 5,
  status: 'active',
  notes: '',
  startedOn: thisMonth(),
};

/** New log, or edit one with ?id=. ?bodyPart= preselects the body part (from the body map). */
export default function LogFormScreen() {
  const params = useLocalSearchParams<{ id?: string; bodyPart?: string }>();
  const id = params.id;
  const me = useMe();
  const [form, setForm] = useState<Form>({ ...EMPTY, bodyPart: params.bodyPart ?? '' });
  const [ownerId, setOwnerId] = useState<number | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; fields: string[] } | null>(null);

  const library = useApi<InjurySummary[]>(form.bodyPart ? `/api/injuries?bodyPart=${form.bodyPart}` : null);

  useEffect(() => {
    if (!id) return;
    getJson<InjuryLog>(`/api/logs/${encodeURIComponent(id)}`)
      .then(({ title, bodyPart, injurySlug, pain, status, notes, startedOn, personId }) => {
        setForm({ title, bodyPart, injurySlug, pain, status, notes, startedOn });
        setOwnerId(personId);
      })
      .catch((e: Error) => setError({ message: e.message, fields: [] }))
      .finally(() => setLoading(false));
  }, [id]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    const personId = ownerId ?? me?.id;
    if (!personId) return setError({ message: 'Pick your name first.', fields: [] });
    setSaving(true);
    setError(null);
    try {
      const body: LogInput = { ...form, personId };
      const saved = id
        ? await sendJson<InjuryLog>(`/api/logs/${encodeURIComponent(id)}`, 'PUT', body)
        : await sendJson<InjuryLog>('/api/logs', 'POST', body);
      if (id) {
        // Editing: back to the log page, which reloads on focus.
        if (router.canGoBack()) router.back();
        else router.replace({ pathname: '/log/[id]', params: { id: String(saved.id) } });
      } else {
        // New log: back to the Friends feed, where it now shows at the top.
        router.dismissTo('/');
      }
    } catch (e) {
      setError({ message: (e as Error).message, fields: e instanceof ApiError ? e.fields : [] });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Screen><ThemedText themeColor="textSecondary">Loading…</ThemedText></Screen>;

  return (
    <Screen>
      <Stack.Screen options={{ title: id ? 'Edit log' : 'Log an injury' }} />
      {!id && <NamePicker />}

      <Field
        label="What happened?"
        value={form.title}
        onChangeText={(v) => set('title', v)}
        placeholder="e.g. Rolled my ankle at basketball"
      />

      <ThemedText type="smallBold">Where?</ThemedText>
      <ChipRow>
        {SORTED_PARTS.map((p) => (
          <Chip
            key={p.slug}
            label={p.name}
            on={form.bodyPart === p.slug}
            onPress={() => setForm((f) => ({ ...f, bodyPart: p.slug, injurySlug: null }))}
          />
        ))}
      </ChipRow>

      {!!library.data?.length && (
        <>
          <ThemedText type="smallBold">Know what it is? (optional)</ThemedText>
          <ChipRow>
            {library.data.map((i) => (
              <Chip
                key={i.slug}
                label={i.name}
                on={form.injurySlug === i.slug}
                onPress={() => set('injurySlug', form.injurySlug === i.slug ? null : i.slug)}
              />
            ))}
          </ChipRow>
        </>
      )}

      <ThemedText type="smallBold">Pain right now (0 = none, 10 = worst)</ThemedText>
      <PainPicker value={form.pain} onChange={(v) => set('pain', v ?? 0)} />

      <Checkbox
        label="Recovered"
        value={form.status === 'recovered'}
        onChange={(v) => set('status', v ? 'recovered' : 'active')}
      />

      <ThemedText type="smallBold">When did it start?</ThemedText>
      <MonthPicker value={form.startedOn} onChange={(v) => set('startedOn', v)} />
      <Field
        label="Notes"
        value={form.notes}
        onChangeText={(v) => set('notes', v)}
        placeholder="How it happened, what the doctor said, what helps…"
        multiline
      />

      {error && (
        <ThemedText type="small" style={styles.error}>
          {error.message}
          {error.fields.length > 0 && `\n• ${error.fields.join('\n• ')}`}
        </ThemedText>
      )}
      <Button
        title={id ? 'Save changes' : 'Save'}
        onPress={save}
        loading={saving}
        disabled={!form.title.trim() || !form.bodyPart || (!id && !me)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: '#E5484D' },
});
