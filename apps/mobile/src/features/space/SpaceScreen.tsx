import { ScrollView, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { HourlyAuroraSection } from './HourlyAuroraSection.tsx';
import { SpacePanel } from './SpacePanel.tsx';
import { spacePanels } from './space-feeds.ts';

export function SpaceScreen() {
  const theme = useTheme();
  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        Space weather
      </Text>
      <HourlyAuroraSection />
      {spacePanels.map((spec) => (
        <SpacePanel key={spec.id} spec={spec} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  title: { fontSize: 32, fontWeight: '700' },
});
