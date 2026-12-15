import { altitudeCurve, chartScale, CHART, formatClock, formatHourTick } from '@zenith/core';
import type { GeoPoint, SkyDay } from '@zenith/core';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { curvePath, isWithin, plotBounds } from './sky-chart-geometry.ts';

const language = 'en';
const SUN_COLOR = '#f5b82e';
const MOON_COLOR = '#9db8ff';
const MARK_OFFSET = 16;

type Props = { position: GeoPoint; sky: SkyDay; from: Date; to: Date; timeZone: string; now: Date };

export function SkyChart({ position, sky, from, to, timeZone, now }: Props) {
  const theme = useTheme();
  const { curves, scale } = useMemo(() => {
    const sun = altitudeCurve('sun', position, from, to);
    const moon = altitudeCurve('moon', position, from, to);
    return { curves: { sun, moon }, scale: chartScale(from, to, [sun, moon], true) };
  }, [position, from, to]);
  const horizon = scale.y(0);
  const instant = now.getTime();
  const marks = [
    { color: SUN_COLOR, above: true, times: [...sky.sun.rises, ...sky.sun.sets] },
    { color: MOON_COLOR, above: false, times: [...sky.moon.rises, ...sky.moon.sets] },
  ];
  return (
    <View accessibilityRole="image" accessibilityLabel="Sun and Moon altitude over the day" style={styles.chart}>
      <Svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} width="100%" style={styles.svg}>
        <Rect
          x={plotBounds.left}
          y={horizon}
          width={plotBounds.right - plotBounds.left}
          height={plotBounds.bottom - horizon}
          fill={theme.border}
          opacity={0.35}
        />
        {scale.gridDegrees.map((degrees) => (
          <Line
            key={degrees}
            x1={plotBounds.left}
            x2={plotBounds.right}
            y1={scale.y(degrees)}
            y2={scale.y(degrees)}
            stroke={degrees === 0 ? theme.mutedText : theme.border}
            strokeWidth={degrees === 0 ? 1.5 : 1}
          />
        ))}
        {scale.gridDegrees.map((degrees) => (
          <SvgText
            key={`label-${degrees}`}
            x={plotBounds.left - 6}
            y={scale.y(degrees) + 4}
            fill={theme.mutedText}
            fontSize={12}
            textAnchor="end"
          >
            {`${degrees}°`}
          </SvgText>
        ))}
        {scale.hourTicks.map((time) => (
          <SvgText
            key={time}
            x={scale.x(time)}
            y={CHART.height - 8}
            fill={theme.mutedText}
            fontSize={12}
            textAnchor="middle"
          >
            {formatHourTick(time, language, timeZone)}
          </SvgText>
        ))}
        <Path d={curvePath(curves.moon, scale)} fill="none" stroke={MOON_COLOR} strokeWidth={2.5} />
        <Path d={curvePath(curves.sun, scale)} fill="none" stroke={SUN_COLOR} strokeWidth={2.5} />
        {marks.flatMap(({ color, above, times }) =>
          times.map((time) => (
            <G key={`${color}-${time.getTime()}`}>
              <Circle cx={scale.x(time.getTime())} cy={horizon} r={4} fill={color} />
              <SvgText
                x={Math.min(Math.max(scale.x(time.getTime()), plotBounds.left + 16), plotBounds.right - 16)}
                y={above ? horizon - MARK_OFFSET + 6 : horizon + MARK_OFFSET + 4}
                fill={color}
                fontSize={12}
                textAnchor="middle"
              >
                {formatClock(time, language, timeZone)}
              </SvgText>
            </G>
          )),
        )}
        {isWithin(instant, from, to) ? (
          <Line
            x1={scale.x(instant)}
            x2={scale.x(instant)}
            y1={CHART.top}
            y2={plotBounds.bottom}
            stroke={theme.accent}
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
        ) : null}
      </Svg>
      <View style={styles.legend}>
        <Text style={{ color: SUN_COLOR }}>Sun</Text>
        <Text style={{ color: MOON_COLOR }}>Moon</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { gap: 8 },
  svg: { aspectRatio: CHART.width / CHART.height },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 24 },
});
