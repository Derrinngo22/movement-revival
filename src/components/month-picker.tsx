import { Chip, ChipRow } from '@/components/chip';
import { MONTHS, thisMonth } from '@/lib/dates';

const YEARS_BACK = 8;

/** Pick a month and year (YYYY-MM). Future months aren't offered. */
export function MonthPicker({ value, onChange }: { value: string; onChange: (ym: string) => void }) {
  const [nowY, nowM] = thisMonth().split('-').map(Number);
  const [y, m] = value.split('-').map(Number);
  const years = Array.from({ length: YEARS_BACK }, (_, i) => nowY - i);
  if (!years.includes(y)) years.push(y); // an older date being edited
  const pad = (n: number) => String(n).padStart(2, '0');
  const months = y === nowY ? nowM : 12;

  return (
    <>
      <ChipRow>
        {years.map((yr) => (
          <Chip
            key={yr}
            label={String(yr)}
            on={yr === y}
            onPress={() => onChange(`${yr}-${pad(yr === nowY ? Math.min(m, nowM) : m)}`)}
          />
        ))}
      </ChipRow>
      <ChipRow>
        {MONTHS.slice(0, months).map((name, i) => (
          <Chip key={name} label={name} on={i + 1 === m} onPress={() => onChange(`${y}-${pad(i + 1)}`)} />
        ))}
      </ChipRow>
    </>
  );
}
