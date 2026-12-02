import { useTranslation } from 'react-i18next';
import type { CurvePoint } from './altitude-curve.ts';
import { ChartAxes } from './ChartAxes.tsx';
import { CHART, chartScale, type ChartScale } from './chart-scale.ts';
import { CrossingMarks } from './CrossingMarks.tsx';
import type { SkyDay } from './sky-day.ts';
import type { SkyWindow, WindowMode } from './sky-window.ts';

type Props = {
  sky: SkyDay;
  window: SkyWindow;
  mode: WindowMode;
  curves: { sun: readonly CurvePoint[]; moon: readonly CurvePoint[] };
  timeZone: string;
  now: Date;
};

const pathOf = (curve: readonly CurvePoint[], scale: ChartScale): string =>
  curve
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${scale.x(point.time).toFixed(1)} ${scale.y(point.altitude).toFixed(1)}`,
    )
    .join(' ');

export function SkyChart({ sky, window, mode, curves, timeZone, now }: Props) {
  const { t } = useTranslation();
  const scale = chartScale(window.from, window.to, [curves.sun, curves.moon], mode === 'fixed');
  const instant = now.getTime();
  const showNow = instant >= window.from.getTime() && instant <= window.to.getTime();
  return (
    <div className="sky-chart">
      <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} role="img" aria-label={t('ephemeris.chart.label')}>
        <ChartAxes scale={scale} timeZone={timeZone} now={showNow ? instant : null} />
        <path className="sky-chart__curve sky-chart__curve--moon" d={pathOf(curves.moon, scale)} />
        <path className="sky-chart__curve sky-chart__curve--sun" d={pathOf(curves.sun, scale)} />
        <CrossingMarks body="moon" times={[...sky.moon.rises, ...sky.moon.sets]} scale={scale} timeZone={timeZone} />
        <CrossingMarks body="sun" times={[...sky.sun.rises, ...sky.sun.sets]} scale={scale} timeZone={timeZone} />
      </svg>
      <ul className="sky-chart__legend">
        <li className="sky-chart__legend-sun">{t('ephemeris.sun.title')}</li>
        <li className="sky-chart__legend-moon">{t('ephemeris.moon.title')}</li>
      </ul>
    </div>
  );
}
