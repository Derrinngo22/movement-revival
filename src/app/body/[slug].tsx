import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { InjuryCard } from '@/components/injury-card';
import { LogCard } from '@/components/log-card';
import { Screen } from '@/components/screen';
import { LoadStatus } from '@/components/status';
import { ThemedText } from '@/components/themed-text';
import { useApi, useReloadOnFocus } from '@/hooks/use-api';
import { bodyPartName } from '@/lib/body-parts';
import type { InjurySummary, LogSummary } from '@/lib/types';

export default function BodyPartScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const name = bodyPartName(slug);
  const { data, loading, error, reload } = useApi<InjurySummary[]>(
    `/api/injuries?bodyPart=${encodeURIComponent(slug)}`,
  );
  useReloadOnFocus(reload);
  const logs = useApi<LogSummary[]>(`/api/logs?bodyPart=${encodeURIComponent(slug)}`);
  useReloadOnFocus(logs.reload);

  return (
    <Screen>
      <Stack.Screen options={{ title: name }} />
      <Link href={{ pathname: '/log/new', params: { bodyPart: slug } }} asChild>
        <Pressable accessibilityRole="button">
          <ThemedText type="linkPrimary">+ Log an injury here</ThemedText>
        </Pressable>
      </Link>
      {!!logs.data?.length && (
        <>
          <ThemedText type="subtitle">Friends with {name.toLowerCase()} injuries</ThemedText>
          {logs.data.map((l) => (
            <LogCard key={l.id} log={l} />
          ))}
        </>
      )}
      <ThemedText type="subtitle">{name} injuries</ThemedText>
      <LoadStatus loading={loading} error={error} />
      {data?.length === 0 && (
        <ThemedText themeColor="textSecondary">No {name.toLowerCase()} injuries added yet.</ThemedText>
      )}
      {data?.map((injury) => <InjuryCard key={injury.slug} injury={injury} />)}
      <Disclaimer />
    </Screen>
  );
}
