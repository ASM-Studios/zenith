import { useId } from 'react';
import { CURVE_HEIGHT, CURVE_PADDING, curveGeometry } from './temperature-curve.ts';
import { hueStyle } from './temperature-hue.ts';

export function TemperatureCurve({ temperatures }: { temperatures: readonly number[] }) {
  const gradientId = useId();
  if (temperatures.length === 0) {
    return null;
  }
  const { width, path, stops } = curveGeometry(temperatures);

  return (
    <svg
      className="weather-hourly__curve"
      aria-hidden="true"
      width={width}
      height={CURVE_HEIGHT}
      viewBox={`0 0 ${width} ${CURVE_HEIGHT}`}
    >
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1={0}
          x2={0}
          y1={CURVE_PADDING}
          y2={CURVE_HEIGHT - CURVE_PADDING}
        >
          {stops.map(({ offset, hue }) => (
            <stop key={offset} className="temperature-stop" offset={offset} style={hueStyle(hue)} />
          ))}
        </linearGradient>
      </defs>
      <path d={path} fill="none" stroke={`url(#${gradientId})`} />
    </svg>
  );
}
