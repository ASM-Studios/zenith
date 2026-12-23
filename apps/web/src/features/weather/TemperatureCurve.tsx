import { useId } from 'react';
import { CURVE_BOTTOM, CURVE_HEIGHT, CURVE_TOP, curveGeometry } from './temperature-curve.ts';
import { COLD_HUE, HOT_HUE, hueStyle } from './temperature-hue.ts';

function Fade({ id, hue, towards }: { id: string; hue: number; towards: 'top' | 'bottom' }) {
  const [from, to] = towards === 'bottom' ? [0, 1] : [1, 0];
  return (
    <linearGradient id={id} x1={0} x2={0} y1={from} y2={to}>
      <stop className="temperature-stop weather-hourly__fade-start" offset={0} style={hueStyle(hue)} />
      <stop className="temperature-stop weather-hourly__fade-end" offset={1} style={hueStyle(hue)} />
    </linearGradient>
  );
}

export function TemperatureCurve({ temperatures }: { temperatures: readonly number[] }) {
  const id = useId();
  if (temperatures.length === 0) {
    return null;
  }
  const { width, path, ticks, fills, stops } = curveGeometry(temperatures);
  const ids = { hue: `${id}hue`, cold: `${id}cold`, hot: `${id}hot` };

  return (
    <svg
      className="weather-hourly__curve"
      aria-hidden="true"
      width={width}
      height={CURVE_HEIGHT}
      viewBox={`0 0 ${width} ${CURVE_HEIGHT}`}
    >
      <defs>
        <linearGradient id={ids.hue} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={CURVE_TOP} y2={CURVE_BOTTOM}>
          {stops.map(({ offset, hue }) => (
            <stop key={offset} className="temperature-stop" offset={offset} style={hueStyle(hue)} />
          ))}
        </linearGradient>
        <Fade id={ids.cold} hue={COLD_HUE} towards="bottom" />
        <Fade id={ids.hot} hue={HOT_HUE} towards="top" />
      </defs>
      {fills.map(({ cold, path: area }) => (
        <path
          key={area}
          className={cold ? 'weather-hourly__cold' : 'weather-hourly__hot'}
          d={area}
          fill={`url(#${cold ? ids.cold : ids.hot})`}
        />
      ))}
      {ticks.map((x) => (
        <line key={x} className="weather-hourly__tick" x1={x} x2={x} y1={0} y2={CURVE_HEIGHT} />
      ))}
      <line className="weather-hourly__frame" x1={0} x2={width} y1={0.5} y2={0.5} />
      <line className="weather-hourly__frame" x1={0} x2={width} y1={CURVE_HEIGHT - 0.5} y2={CURVE_HEIGHT - 0.5} />
      <path className="weather-hourly__line" d={path} fill="none" stroke={`url(#${ids.hue})`} />
    </svg>
  );
}
