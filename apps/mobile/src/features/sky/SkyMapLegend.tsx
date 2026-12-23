import type { SkyMap } from '@zenith/core';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import type { Palette } from '../../theme/palette.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { mapFacts } from './map-content.ts';

const entries: readonly { text: string; symbol: (theme: Palette) => ReactElement }[] = [
  {
    text: 'Circle: the horizon, the zenith is at the centre',
    symbol: (theme) => <Circle cx={10} cy={10} r={8} fill="none" stroke={theme.border} strokeWidth={2} />,
  },
  {
    text: 'Thin lines: constellation figures',
    symbol: (theme) => <Line x1={2} y1={10} x2={18} y2={10} stroke={theme.mutedText} />,
  },
  {
    text: 'Thick dashed lines: the highlighted constellation',
    symbol: (theme) => (
      <Line x1={2} y1={10} x2={18} y2={10} stroke={theme.accent} strokeWidth={3} strokeDasharray="6 3" />
    ),
  },
  {
    text: 'Dots: stars, larger when brighter',
    symbol: (theme) => <Circle cx={10} cy={10} r={3} fill={theme.text} />,
  },
  {
    text: 'Ring: the Moon',
    symbol: (theme) => <Circle cx={10} cy={10} r={6} fill="none" stroke={theme.accent} strokeWidth={3} />,
  },
  {
    text: 'Letters: cardinal points',
    symbol: (theme) => (
      <SvgText x={10} y={14} fill={theme.mutedText} fontSize={12} fontWeight="700" textAnchor="middle">
        N
      </SvgText>
    ),
  },
];

export function SkyMapLegend({ map, magnitudeLimit }: { map: SkyMap; magnitudeLimit: number }) {
  const theme = useTheme();
  return (
    <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        Legend
      </Text>
      {entries.map(({ text, symbol }) => (
        <View key={text} style={styles.entry}>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Svg viewBox="0 0 20 20" width={20} height={20}>
              {symbol(theme)}
            </Svg>
          </View>
          <Text style={[styles.text, { color: theme.mutedText }]}>{text}</Text>
        </View>
      ))}
      {mapFacts(map, magnitudeLimit).map((fact) => (
        <Text key={fact} style={{ color: theme.text }}>
          {fact}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 },
  title: { fontSize: 18, fontWeight: '600' },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { flexShrink: 1, fontSize: 14 },
});
