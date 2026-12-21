import { Text } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';

export function RowTexts({ rows }: { rows: string[] }) {
  const theme = useTheme();
  return rows.map((row) => (
    <Text key={row} style={[textStyle(15, 400), { color: theme.mutedText }]}>
      {row}
    </Text>
  ));
}
