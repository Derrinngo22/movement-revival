import { ActivityIndicator } from 'react-native';

import { ThemedText } from '@/components/themed-text';

/** Loading spinner or error message for API-backed screens. Renders nothing otherwise. */
export function LoadStatus({ loading, error }: { loading: boolean; error: string | null }) {
  if (error) return <ThemedText themeColor="textSecondary">Couldn&apos;t load: {error}</ThemedText>;
  if (loading) return <ActivityIndicator />;
  return null;
}
