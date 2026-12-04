import { Stack, useLocalSearchParams } from 'expo-router';

import { Disclaimer } from '@/components/disclaimer';
import { InjuryCard } from '@/components/injury-card';
import { Screen } from '@/components/screen';
import { LoadStatus } from '@/components/status';
import { ThemedText } from '@/components/themed-text';
import { useApi, useReloadOnFocus } from '@/hooks/use-api';
import { bodyPartName } from '@/lib/body-parts';
import type { InjurySummary } from '@/lib/types';

export default function BodyPartScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const name = bodyPartName(slug);
  const { data, loading, error, reload } = useApi<InjurySummary[]>(
    `/api/injuries?bodyPart=${encodeURIComponent(slug)}`,
  );
  useReloadOnFocus(reload);

  return (
    <Screen>
      <Stack.Screen options={{ title: name }} />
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
