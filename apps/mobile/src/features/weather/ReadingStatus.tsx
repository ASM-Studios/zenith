import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';
import type { SpaceReading } from '../space/reading-state.ts';
import { formatUpdatedAt } from './weather-format.ts';

export function ReadingStatus({ reading }: { reading: Pick<SpaceReading<unknown>, 'status' | 'updatedAt'> }) {
  const theme = useTheme();
  if (reading.status === 'fresh') {
    return (
      <Text style={[styles.note, { color: theme.mutedText }]}>{`Updated ${formatUpdatedAt(reading.updatedAt)}`}</Text>
    );
  }
  return (
    <View accessibilityRole="alert" style={[styles.banner, { borderColor: theme.border }]}>
      <Text style={[textStyle(14, 400), { color: theme.text }]}>
        {`This reading is out of date. Last updated ${formatUpdatedAt(reading.updatedAt)}.`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  note: textStyle(12, 400),
  banner: { borderWidth: 1, borderRadius: 12, padding: 12 },
});
