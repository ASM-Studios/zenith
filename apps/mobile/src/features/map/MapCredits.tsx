import type { MapCredit } from '@zenith/core';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';

export function MapCredits({ credits }: { credits: readonly MapCredit[] }) {
  const theme = useTheme();
  return (
    <View style={[styles.credits, { backgroundColor: theme.surface }]}>
      {credits.map(({ label, url }) => (
        <Pressable
          key={url}
          accessibilityRole="link"
          accessibilityLabel={label}
          onPress={() => void Linking.openURL(url).catch(() => undefined)}
          style={styles.credit}
        >
          <Text style={[styles.label, { color: theme.accent }]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  credits: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  credit: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 6 },
  label: { fontSize: 11 },
});
