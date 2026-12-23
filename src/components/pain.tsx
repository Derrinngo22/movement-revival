import { Pressable, StyleSheet, View } from 'react-native';

import { Chip, ChipRow } from '@/components/chip';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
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

/** A tick box with a label, e.g. "Recovered". */
export function Checkbox({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      style={styles.checkRow}>
      <View style={[styles.box, value && styles.boxOn]}>
        {value && <ThemedText style={styles.tick}>✓</ThemedText>}
      </View>
      <ThemedText>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.one },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#8888',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: '#30A46C', borderColor: '#30A46C' },
  tick: { color: '#fff', fontSize: 14, lineHeight: 18 },
  badge: { borderWidth: 2, borderRadius: Spacing.four, paddingHorizontal: Spacing.two, paddingVertical: 2 },
});
