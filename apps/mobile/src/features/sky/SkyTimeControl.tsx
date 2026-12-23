import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton.tsx';
import { TextField } from '../../components/TextField.tsx';
import { enterTime, formatTimeEntry, isEntryFor, type TimeEntry } from './time-entry.ts';

const HOUR_MS = 3_600_000;

type Props = { instant: Date; timeZone: string; onChange: (instant: Date) => void; onNow: () => void };

export function SkyTimeControl({ instant, timeZone, onChange, onNow }: Props) {
  const [entry, setEntry] = useState<TimeEntry | null>(null);
  const current = isEntryFor(entry, instant) ? entry : null;
  const type = (text: string) => {
    const typed = enterTime(text, instant, timeZone);
    setEntry(typed);
    onChange(typed.instant);
  };
  const shiftBy = (deltaMs: number) => {
    setEntry(null);
    onChange(new Date(instant.getTime() + deltaMs));
  };
  const goToNow = () => {
    setEntry(null);
    onNow();
  };

  return (
    <View style={styles.control}>
      <TextField
        label={`Date and time (${timeZone})`}
        value={current?.text ?? formatTimeEntry(instant, timeZone)}
        onChangeText={type}
        error={current?.valid === false ? 'Use the format 2026-12-31 22:00.' : undefined}
      />
      <View style={styles.buttons}>
        <PrimaryButton label="1 hour earlier" onPress={() => shiftBy(-HOUR_MS)} />
        <PrimaryButton label="1 hour later" onPress={() => shiftBy(HOUR_MS)} />
        <PrimaryButton label="Now" onPress={goToNow} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  control: { gap: 12 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
