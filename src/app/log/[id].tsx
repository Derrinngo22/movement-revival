import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { NamePicker } from '@/components/name-picker';
import { Checkbox, PainBadge, PainPicker } from '@/components/pain';
import { Screen } from '@/components/screen';
import { LoadStatus } from '@/components/status';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useApi, useReloadOnFocus } from '@/hooks/use-api';
import { adminRequest, getAdminPassword } from '@/lib/admin';
import { sendJson } from '@/lib/api';
import { bodyPartName } from '@/lib/body-parts';
import { formatMonth, sinceMonth, timeAgo } from '@/lib/dates';
import { STATUS_LABELS } from '@/lib/log-schema';
import { useMe } from '@/lib/me';
import type { InjuryLog } from '@/lib/types';

export default function LogScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: log, loading, error, reload } = useApi<InjuryLog>(`/api/logs/${encodeURIComponent(id)}`);
  useReloadOnFocus(reload);

  if (!log) {
    return (
      <Screen>
        <LoadStatus loading={loading} error={error} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: log.personName }} />
      <View style={styles.top}>
        <View style={styles.titles}>
          <ThemedText type="small" themeColor="textSecondary">
            {log.personName} · {bodyPartName(log.bodyPart)}
          </ThemedText>
          <ThemedText type="subtitle">{log.title}</ThemedText>
        </View>
        <PainBadge pain={log.pain} status={log.status} />
      </View>
      <ThemedText themeColor="textSecondary">
        {STATUS_LABELS[log.status]} · started {formatMonth(log.startedOn)}
        {sinceMonth(log.startedOn) !== 'this month' && ` (${sinceMonth(log.startedOn)} ago)`}
      </ThemedText>

      {log.injurySlug && (
        <Link href={{ pathname: '/injury/[slug]', params: { slug: log.injurySlug } }} asChild>
          <Pressable>
            <ThemedText type="linkPrimary">About {log.injuryName ?? 'this injury'}: rehab and red flags →</ThemedText>
          </Pressable>
        </Link>
      )}
      {!!log.notes && <ThemedText>{log.notes}</ThemedText>}

      <Link href={{ pathname: '/log/new', params: { id: String(log.id) } }} asChild>
        <Pressable>
          <ThemedText type="linkPrimary">Edit</ThemedText>
        </Pressable>
      </Link>

      <AddUpdate log={log} onAdded={reload} />

      <ThemedText type="smallBold">Updates</ThemedText>
      {log.updates.length === 0 && <ThemedText themeColor="textSecondary">No updates yet.</ThemedText>}
      {log.updates.map((u) => (
        <ThemedView key={u.id} type="backgroundElement" style={styles.update}>
          <ThemedText type="small" themeColor="textSecondary">
            <ThemedText type="smallBold">{u.authorName}</ThemedText> · {timeAgo(u.createdAt)}
            {u.pain !== null && ` · pain ${u.pain}/10`}
            {u.status && ` · ${STATUS_LABELS[u.status]}`}
          </ThemedText>
          {!!u.note && <ThemedText>{u.note}</ThemedText>}
        </ThemedView>
      ))}

      {getAdminPassword() && <AdminDelete id={log.id} />}
    </Screen>
  );
}

/** Check-in (owner: new pain/status) or comment (anyone). */
function AddUpdate({ log, onAdded }: { log: InjuryLog; onAdded: () => void }) {
  const me = useMe();
  const [note, setNote] = useState('');
  const [pain, setPain] = useState<number | null>(null);
  // Ticking flips the injury: ongoing → recovered, or recovered → ongoing again.
  const [flip, setFlip] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOwner = me?.id === log.personId;

  const submit = async () => {
    if (!me) return;
    setBusy(true);
    setError(null);
    try {
      const status = flip ? (log.status === 'recovered' ? 'active' : 'recovered') : null;
      await sendJson(`/api/logs/${log.id}/updates`, 'POST', { authorId: me.id, note, pain, status });
      setNote('');
      setPain(null);
      setFlip(false);
      onAdded();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView type="backgroundElement" style={styles.box}>
      <ThemedText type="smallBold">{isOwner ? 'Check in' : 'Leave a note'}</ThemedText>
      {!me ? (
        <NamePicker />
      ) : (
        <>
          <Field
            label={isOwner ? 'How is it today?' : `Message for ${log.personName}`}
            value={note}
            onChangeText={setNote}
            multiline
            style={styles.input}
          />
          {isOwner && (
            <>
              <ThemedText type="small" themeColor="textSecondary">
                Pain today (optional)
              </ThemedText>
              <PainPicker value={pain} onChange={setPain} allowNone />
              <Checkbox
                label={log.status === 'recovered' ? 'Hurting again (reopen)' : 'Recovered'}
                value={flip}
                onChange={setFlip}
              />
            </>
          )}
          {error && (
            <ThemedText type="small" style={styles.error}>
              {error}
            </ThemedText>
          )}
          <Button
            title="Post"
            onPress={submit}
            loading={busy}
            disabled={!note.trim() && pain === null && !flip}
          />
        </>
      )}
    </ThemedView>
  );
}

function AdminDelete({ id }: { id: number }) {
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    if (Platform.OS === 'web' && !window.confirm('Delete this log and its updates?')) return;
    setBusy(true);
    try {
      await adminRequest(`/api/logs/${id}`, 'DELETE');
      router.replace('/');
    } finally {
      setBusy(false);
    }
  };
  return <Button title="Delete log (admin)" variant="secondary" onPress={remove} loading={busy} />;
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', gap: Spacing.three, alignItems: 'flex-start' },
  titles: { flex: 1, gap: Spacing.one },
  box: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.two },
  input: { borderWidth: StyleSheet.hairlineWidth, borderColor: '#8885' },
  update: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.one },
  error: { color: '#E5484D' },
});
