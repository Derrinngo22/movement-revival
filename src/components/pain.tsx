import { StyleSheet, View } from 'react-native';

import { Chip, ChipRow } from '@/components/chip';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { STATUS_LABELS } from '@/lib/log-schema';
import type { LogStatus } from '@/lib/types';

/** Green → amber → red as pain goes 0 → 10. */
export function painColor(pain: number): string {
  if (pain <= 3) return '#30A46C';
  if (pain <= 6) return '#F5A623';
  return '#E5484D';
}

export function PainBadge({ pain, status }: { pain: number; status: LogStatus }) {
  const color = status === 'recovered' ? '#8888' : painColor(pain);
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <ThemedText type="smallBold" style={{ color }}>
        {status === 'recovered' ? '✓' : `${pain}/10`}
      </ThemedText>
    </View>
  );
}

/** 0–10 picker. With `allowNone`, tapping the selected value clears it. */
export function PainPicker({
  value,
  onChange,
  allowNone,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  allowNone?: boolean;
}) {
  return (
    <ChipRow>
      {Array.from({ length: 11 }, (_, n) => (
        <Chip key={n} label={String(n)} on={value === n} onPress={() => onChange(allowNone && value === n ? null : n)} />
      ))}
    </ChipRow>
  );
}

export function StatusPicker({
  value,
  onChange,
  allowNone,
}: {
  value: LogStatus | null;
  onChange: (v: LogStatus | null) => void;
  allowNone?: boolean;
}) {
  return (
    <ChipRow>
      {(Object.keys(STATUS_LABELS) as LogStatus[]).map((s) => (
        <Chip
          key={s}
          label={STATUS_LABELS[s]}
          on={value === s}
          onPress={() => onChange(allowNone && value === s ? null : s)}
        />
      ))}
    </ChipRow>
  );
}

const styles = StyleSheet.create({
  badge: { borderWidth: 2, borderRadius: Spacing.four, paddingHorizontal: Spacing.two, paddingVertical: 2 },
});
