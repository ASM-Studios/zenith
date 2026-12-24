import { StyleSheet, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';

export function LegalHeading({ title }: { title: string }) {
  const theme = useTheme();
  return (
    <Text accessibilityRole="header" style={[styles.heading, { color: theme.text }]}>
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 18, fontWeight: '600', marginTop: 12 },
});
