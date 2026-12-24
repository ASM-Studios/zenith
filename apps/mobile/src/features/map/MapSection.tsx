import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { LayerFeed } from './useLayerFeed.tsx';

interface MapSectionProps<T> {
  title: string;
  feed: LayerFeed<T>;
  healthy?: boolean;
  children: (data: T) => ReactNode;
}

export function MapSection<T>({ title, feed, healthy = true, children }: MapSectionProps<T>) {
  const theme = useTheme();
  const failed = feed.kind === 'unavailable' || !healthy;
  return (
    <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {title}
      </Text>
      {feed.kind === 'loading' ? <Text style={{ color: theme.mutedText }}>Loading</Text> : null}
      {failed ? (
        <Text accessibilityRole="alert" style={{ color: theme.text }}>
          This data cannot be loaded right now. The rest of the screen keeps working.
        </Text>
      ) : null}
      {feed.kind === 'ready' ? children(feed.data) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 },
  title: { fontSize: 18, fontWeight: '600' },
});
