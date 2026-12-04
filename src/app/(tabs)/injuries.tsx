import { useDeferredValue, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { InjuryCard } from '@/components/injury-card';
import { Screen } from '@/components/screen';
import { LoadStatus } from '@/components/status';
import { ThemedText } from '@/components/themed-text';
import { Spacing, TopTabInset } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useTheme } from '@/hooks/use-theme';
import type { InjurySummary } from '@/lib/types';

export default function InjuriesScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query.trim());
  const { data, loading, error } = useApi<InjurySummary[]>(
    `/api/injuries${q ? `?q=${encodeURIComponent(q)}` : ''}`,
  );

  return (
    <Screen topInset={TopTabInset}>
      <ThemedText type="title">Injuries</ThemedText>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search injuries, symptoms or sports"
        placeholderTextColor={theme.textSecondary}
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement }]}
      />
      <LoadStatus loading={loading && !data} error={error} />
      {data?.length === 0 && (
        <ThemedText themeColor="textSecondary">
          {q ? `No injuries match “${q}”.` : 'No injuries yet.'}
        </ThemedText>
      )}
      {data?.map((injury) => <InjuryCard key={injury.slug} injury={injury} />)}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    fontSize: 16,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
});
