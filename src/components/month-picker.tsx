import { Picker } from '@react-native-picker/picker';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { MONTHS, thisMonth } from '@/lib/dates';

const YEARS_BACK = 41; // this year plus the 40 before it

/** Month and year dropdowns (value is YYYY-MM). Future months aren't offered. */
export function MonthPicker({ value, onChange }: { value: string; onChange: (ym: string) => void }) {
  const theme = useTheme();
  const [nowY, nowM] = thisMonth().split('-').map(Number);
  const [y, m] = value.split('-').map(Number);
  const years = Array.from({ length: YEARS_BACK }, (_, i) => nowY - i);
  if (!years.includes(y)) years.push(y); // an older date being edited
  const pad = (n: number) => String(n).padStart(2, '0');
  const lastMonth = y === nowY ? nowM : 12;

  const style = [styles.picker, { color: theme.text, backgroundColor: theme.backgroundElement }];
  return (
    <View style={styles.row}>
      <Picker
        selectedValue={m}
        onValueChange={(v) => onChange(`${y}-${pad(Number(v))}`)}
        style={[style, styles.month]}
        dropdownIconColor={theme.text}
        accessibilityLabel="Month">
        {MONTHS.slice(0, lastMonth).map((name, i) => (
          <Picker.Item key={name} label={name} value={i + 1} />
        ))}
      </Picker>
      <Picker
        selectedValue={y}
        onValueChange={(v) => {
          const yr = Number(v);
          onChange(`${yr}-${pad(yr === nowY ? Math.min(m, nowM) : m)}`);
        }}
        style={[style, styles.year]}
        dropdownIconColor={theme.text}
        accessibilityLabel="Year">
        {years.map((yr) => (
          <Picker.Item key={yr} label={String(yr)} value={yr} />
        ))}
      </Picker>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.two },
  picker: { fontSize: 16, padding: Spacing.three, borderRadius: Spacing.two, borderWidth: 0, minHeight: 48 },
  month: { flex: 3 },
  year: { flex: 2 },
});
