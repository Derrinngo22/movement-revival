import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { BODY_PARTS } from '@/data/body-parts';
import { getJson } from '@/lib/api';
import { adminRequest, ApiError, getAdminPassword, signIn } from '@/lib/admin';
import type { InjuryInput } from '@/lib/injury-schema';
import type { Injury } from '@/lib/types';

const SORTED_PARTS = [...BODY_PARTS].sort((a, b) => a.name.localeCompare(b.name));

/** Form state: lists are edited as text (one item per line / comma-separated). */
type PhaseForm = { title: string; goal: string; exercises: string };
type Form = {
  name: string;
  bodyParts: string[];
  summary: string;
  symptoms: string;
  causes: string;
  redFlags: string;
  rehab: PhaseForm[];
  prevention: string;
  sports: string;
};

const EMPTY: Form = {
  name: '',
  bodyParts: [],
  summary: '',
  symptoms: '',
  causes: '',
  redFlags: '',
  rehab: [{ title: '', goal: '', exercises: '' }],
  prevention: '',
  sports: '',
};

function toForm(i: InjuryInput): Form {
  return {
    ...i,
    rehab: i.rehab.map((p) => ({ ...p, exercises: p.exercises.join('\n') })),
    sports: i.sports.join(', '),
  };
}

function fromForm(f: Form): InjuryInput {
  const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
  return {
    ...f,
    rehab: f.rehab
      .map((p) => ({ title: p.title.trim(), goal: p.goal.trim(), exercises: lines(p.exercises) }))
      .filter((p) => p.title || p.goal || p.exercises.length),
    sports: f.sports.split(',').map((s) => s.trim()).filter(Boolean),
  };
}

export default function AdminScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const [signedIn, setSignedIn] = useState(getAdminPassword() !== null);

  return (
    <Screen>
      <Stack.Screen options={{ title: slug ? 'Edit injury' : 'Add injury' }} />
      {signedIn ? <InjuryForm slug={slug} /> : <SignIn onDone={() => setSignedIn(true)} />}
    </Screen>
  );
}

function SignIn({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn(pw);
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ThemedText type="subtitle">Admin</ThemedText>
      <Field
        label="Admin password"
        value={pw}
        onChangeText={setPw}
        secureTextEntry
        autoFocus
        onSubmitEditing={submit}
      />
      {error && <ErrorText>{error}</ErrorText>}
      <Button title="Sign in" onPress={submit} loading={busy} disabled={!pw} />
    </>
  );
}

function InjuryForm({ slug }: { slug?: string }) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [notes, setNotes] = useState('');
  const [loadingExisting, setLoadingExisting] = useState(Boolean(slug));
  const [drafting, setDrafting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; fields: string[] } | null>(null);
  const [drafted, setDrafted] = useState(false);

  useEffect(() => {
    if (!slug) return;
    getJson<Injury>(`/api/injuries/${encodeURIComponent(slug)}`)
      .then((i) => setForm(toForm(i)))
      .catch((e: Error) => setError({ message: e.message, fields: [] }))
      .finally(() => setLoadingExisting(false));
  }, [slug]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setPhase = (i: number, patch: Partial<PhaseForm>) =>
    set('rehab', form.rehab.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const toggleBodyPart = (s: string) =>
    set('bodyParts', form.bodyParts.includes(s) ? form.bodyParts.filter((b) => b !== s) : [...form.bodyParts, s]);

  const showError = (e: unknown) =>
    setError({ message: (e as Error).message, fields: e instanceof ApiError ? e.fields : [] });

  const draft = async () => {
    setDrafting(true);
    setError(null);
    try {
      const result = await adminRequest<InjuryInput>('/api/draft', 'POST', {
        name: form.name,
        bodyParts: form.bodyParts,
        notes,
      });
      setForm(toForm(result));
      setDrafted(true);
    } catch (e) {
      showError(e);
    } finally {
      setDrafting(false);
    }
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const saved = slug
        ? await adminRequest<Injury>(`/api/injuries/${encodeURIComponent(slug)}`, 'PUT', fromForm(form))
        : await adminRequest<Injury>('/api/injuries', 'POST', fromForm(form));
      router.replace({ pathname: '/injury/[slug]', params: { slug: saved.slug } });
    } catch (e) {
      showError(e);
    } finally {
      setSaving(false);
    }
  };

  if (loadingExisting) return <ThemedText themeColor="textSecondary">Loading…</ThemedText>;

  return (
    <>
      <ThemedText type="subtitle">{slug ? 'Edit injury' : 'Add injury'}</ThemedText>

      <Field label="Injury name" value={form.name} onChangeText={(v) => set('name', v)} placeholder="e.g. Shin splints" />

      <View style={styles.group}>
        <ThemedText type="smallBold">Body parts</ThemedText>
        <View style={styles.chips}>
          {SORTED_PARTS.map((p) => {
            const on = form.bodyParts.includes(p.slug);
            return (
              <Pressable key={p.slug} onPress={() => toggleBodyPart(p.slug)} accessibilityState={{ selected: on }}>
                <ThemedView type={on ? 'backgroundSelected' : 'backgroundElement'} style={[styles.chip, on && styles.chipOn]}>
                  <ThemedText type="small" themeColor={on ? 'text' : 'textSecondary'}>
                    {p.name}
                  </ThemedText>
                </ThemedView>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ThemedView type="backgroundElement" style={styles.draftBox}>
        <ThemedText type="smallBold">✨ AI draft</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Claude fills in every field below from the name. Review and edit before saving. It replaces what&apos;s
          in the form.
        </ThemedText>
        <Field
          label="Notes for Claude (optional)"
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Anything to include, e.g. a rehab exercise you like"
          style={styles.inPhase}
        />
        <Button
          title={drafted ? 'Redraft with AI' : 'Draft with AI'}
          variant="secondary"
          onPress={draft}
          loading={drafting}
          disabled={form.name.trim().length < 2}
        />
        {drafting && (
          <ThemedText type="small" themeColor="textSecondary">
            Drafting… this can take 20–60 seconds.
          </ThemedText>
        )}
      </ThemedView>

      <Field label="Summary" value={form.summary} onChangeText={(v) => set('summary', v)} multiline />
      <Field label="Symptoms" value={form.symptoms} onChangeText={(v) => set('symptoms', v)} multiline />
      <Field label="Causes" value={form.causes} onChangeText={(v) => set('causes', v)} multiline />
      <Field
        label="Red flags"
        hint="Signs that mean: see a doctor or physio."
        value={form.redFlags}
        onChangeText={(v) => set('redFlags', v)}
        multiline
      />

      <ThemedText type="smallBold">Rehab phases</ThemedText>
      {form.rehab.map((phase, i) => (
        <ThemedView key={i} type="backgroundElement" style={styles.phase}>
          <Field
            label={`Phase ${i + 1} title`}
            value={phase.title}
            onChangeText={(v) => setPhase(i, { title: v })}
            placeholder="e.g. Protect (days 0–3)"
            style={styles.inPhase}
          />
          <Field label="Goal" value={phase.goal} onChangeText={(v) => setPhase(i, { goal: v })} style={styles.inPhase} />
          <Field
            label="Exercises"
            hint="One per line."
            value={phase.exercises}
            onChangeText={(v) => setPhase(i, { exercises: v })}
            multiline
            style={styles.inPhase}
          />
          {form.rehab.length > 1 && (
            <Button
              title="Remove phase"
              variant="secondary"
              onPress={() => set('rehab', form.rehab.filter((_, j) => j !== i))}
            />
          )}
        </ThemedView>
      ))}
      {form.rehab.length < 5 && (
        <Button
          title="+ Add phase"
          variant="secondary"
          onPress={() => set('rehab', [...form.rehab, { title: '', goal: '', exercises: '' }])}
        />
      )}

      <Field label="Prevention" value={form.prevention} onChangeText={(v) => set('prevention', v)} multiline />
      <Field
        label="Related sports"
        hint="Comma-separated."
        value={form.sports}
        onChangeText={(v) => set('sports', v)}
        placeholder="Running, Soccer"
      />

      {error && (
        <ErrorText>
          {error.message}
          {error.fields.length > 0 && `\n• ${error.fields.join('\n• ')}`}
        </ErrorText>
      )}
      <Button title={slug ? 'Save changes' : 'Save injury'} onPress={save} loading={saving} />
    </>
  );
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <ThemedText type="small" style={styles.error}>
      {children}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: { paddingVertical: Spacing.two, paddingHorizontal: Spacing.three, borderRadius: Spacing.four },
  chipOn: { borderWidth: 1, borderColor: '#208AEF' },
  draftBox: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.two },
  phase: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.two },
  // Inputs on a grey panel need a border to stand out from it.
  inPhase: { borderWidth: StyleSheet.hairlineWidth, borderColor: '#8885' },
  error: { color: '#E5484D' },
});
