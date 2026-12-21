import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { CARD_GAP, CARD_WIDTH, SLOT_HEIGHT, curvePath, curvePoints, gradientStops } from './temperature-curve.ts';

type TemperatureCurveProps = { temperatures: number[]; nowFill: string; cardFill: string; top: number };

export function TemperatureCurve({ temperatures, nowFill, cardFill, top }: TemperatureCurveProps) {
  const points = curvePoints(temperatures);
  const stops = gradientStops(temperatures);
  const width = temperatures.length * (CARD_WIDTH + CARD_GAP) - CARD_GAP;
  return (
    <Svg
      width={width}
      height={SLOT_HEIGHT}
      style={{ position: 'absolute', top, left: 0 }}
      pointerEvents="none"
      accessible={false}
    >
      <Defs>
        <LinearGradient
          id="temperature"
          gradientUnits="userSpaceOnUse"
          x1={points[0]?.x ?? 0}
          y1={0}
          x2={points.at(-1)?.x ?? width}
          y2={0}
        >
          {stops.map((stop) => (
            <Stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
          ))}
        </LinearGradient>
      </Defs>
      <Path d={curvePath(points)} stroke="url(#temperature)" strokeWidth={3} strokeLinecap="round" fill="none" />
      {points.map((point, index) => (
        <Circle
          key={point.x}
          cx={point.x}
          cy={point.y}
          r={5}
          fill={stops[index]?.color}
          stroke={index === 0 ? nowFill : cardFill}
          strokeWidth={2}
        />
      ))}
    </Svg>
  );
}
