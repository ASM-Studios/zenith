import { CARDINAL_LABEL_SCALE, constellationLabelPoint, SKY_MAP_VIEW, svgCoordinates, toSvgPoint } from '@zenith/core';
import type { SkyMap, SkyMapLine, SkyMapStar } from '@zenith/core';
import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { linesPath, starsPath } from './map-paths.ts';
import { constellationName } from './sky-text.ts';

const LABEL_BASELINE = 5;
const CARDINAL_BASELINE = 4;

type Props = {
  map: SkyMap;
  figures: ReadonlyMap<string, readonly SkyMapLine[]>;
  highlighted: string | null;
  hidden: ReadonlySet<string>;
};

const Figure = memo(function Figure({ lines, highlighted }: { lines: readonly SkyMapLine[]; highlighted: boolean }) {
  const theme = useTheme();
  const path = useMemo(() => linesPath(lines), [lines]);
  return (
    <Path
      d={path}
      fill="none"
      stroke={highlighted ? theme.accent : theme.mutedText}
      strokeWidth={highlighted ? 3 : 1}
      strokeDasharray={highlighted ? '6 3' : undefined}
    />
  );
});

const Stars = memo(function Stars({ stars }: { stars: readonly SkyMapStar[] }) {
  const theme = useTheme();
  const path = useMemo(() => starsPath(stars), [stars]);
  return <Path d={path} fill={theme.text} />;
});

function FigureLabel({ map, constellation }: { map: SkyMap; constellation: string }) {
  const theme = useTheme();
  const point = constellationLabelPoint(map, constellation);
  if (point === null) return null;
  const { x, y } = toSvgPoint(point);
  const text = { x, y: y + LABEL_BASELINE, fontSize: 14, fontWeight: '700', textAnchor: 'middle' } as const;
  const name = constellationName(constellation);
  return (
    <>
      <SvgText {...text} fill={theme.surface} stroke={theme.surface} strokeWidth={4}>
        {name}
      </SvgText>
      <SvgText {...text} fill={theme.text}>
        {name}
      </SvgText>
    </>
  );
}

export const SkyDrawing = memo(function SkyDrawing({ map, figures, highlighted, hidden }: Props) {
  const theme = useTheme();
  const moon = map.moon === null ? null : svgCoordinates(map.moon);
  return (
    <Svg viewBox={`0 0 ${SKY_MAP_VIEW.size} ${SKY_MAP_VIEW.size}`} width="100%" style={styles.svg}>
      <Circle
        cx={SKY_MAP_VIEW.center}
        cy={SKY_MAP_VIEW.center}
        r={SKY_MAP_VIEW.radius}
        fill={theme.surface}
        stroke={theme.border}
        strokeWidth={2}
      />
      {[...figures]
        .filter(([constellation]) => !hidden.has(constellation))
        .map(([constellation, lines]) => (
          <Figure key={constellation} lines={lines} highlighted={constellation === highlighted} />
        ))}
      <Stars stars={map.stars} />
      {highlighted === null || hidden.has(highlighted) ? null : <FigureLabel map={map} constellation={highlighted} />}
      {moon === null ? null : (
        <Circle cx={moon.x} cy={moon.y} r={6} fill="none" stroke={theme.accent} strokeWidth={3} />
      )}
      {map.cardinals.map((cardinal) => {
        const { x, y } = toSvgPoint(cardinal, CARDINAL_LABEL_SCALE);
        return (
          <SvgText
            key={cardinal.label}
            x={x}
            y={y + CARDINAL_BASELINE}
            fill={theme.mutedText}
            fontSize={12}
            fontWeight="700"
            textAnchor="middle"
          >
            {cardinal.label}
          </SvgText>
        );
      })}
    </Svg>
  );
});

const styles = StyleSheet.create({
  svg: { aspectRatio: 1 },
});
