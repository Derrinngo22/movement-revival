import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { PainBadge } from '@/components/pain';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { bodyPartName } from '@/lib/body-parts';
import { sinceMonth, timeAgo } from '@/lib/dates';
import { STATUS_LABELS } from '@/lib/log-schema';
import type { LogSummary } from '@/lib/types';

export function LogCard({ log, showPerson = true }: { log: LogSummary; showPerson?: boolean }) {
  return (
    <Link href={{ pathname: '/log/[id]', params: { id: String(log.id) } }} asChild>
      <Pressable style={({ pressed }) => pressed && styles.pressed}>
        <ThemedView type="backgroundElement" style={styles.card}>
          <View style={styles.top}>
            <View style={styles.titles}>
              {showPerson && <ThemedText type="smallBold">{log.personName}</ThemedText>}
              <ThemedText style={styles.title} numberOfLines={2}>
                {log.title}
              </ThemedText>
            </View>
            <PainBadge pain={log.pain} status={log.status} />
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            {[
              bodyPartName(log.bodyPart),
              STATUS_LABELS[log.status],
              log.status === 'recovered' ? null : sinceMonth(log.startedOn),
              log.updateCount ? `${log.updateCount} update${log.updateCount === 1 ? '' : 's'}` : null,
              timeAgo(log.updatedAt),
            ]
              .filter(Boolean)
              .join(' · ')}
          </ThemedText>
        </ThemedView>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.two },
  top: { flexDirection: 'row', gap: Spacing.three, alignItems: 'flex-start' },
  titles: { flex: 1, gap: 2 },
  title: { fontSize: 16 },
  pressed: { opacity: 0.7 },
});
