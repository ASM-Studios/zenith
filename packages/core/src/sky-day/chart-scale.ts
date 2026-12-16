import type { CurvePoint } from './altitude-curve.ts';

const HOUR_MS = 3_600_000;
const TICK_HOURS = 3;
const MIN_RANGE_DEGREES = 30;
const ROUND_TO_DEGREES = 10;

export const CHART = { width: 720, height: 260, left: 40, right: 16, top: 16, bottom: 28 };

export type ChartScale = {
  x: (time: number) => number;
  y: (altitude: number) => number;
  range: number;
  gridDegrees: number[];
  hourTicks: number[];
};

const rangeOf = (curves: readonly (readonly CurvePoint[])[]): number => {
  const largest = Math.max(...curves.flatMap((curve) => curve.map((point) => Math.abs(point.altitude))));
  return Math.max(MIN_RANGE_DEGREES, Math.ceil(largest / ROUND_TO_DEGREES) * ROUND_TO_DEGREES);
};

const gridOf = (range: number): number[] => {
  const step = range > 60 ? 30 : 15;
  const lines: number[] = [];
  for (let degrees = -Math.floor(range / step) * step; degrees <= range; degrees += step) lines.push(degrees);
  return lines;
};

const ticksOf = (from: number, to: number, fixed: boolean): number[] => {
  const first = fixed ? from : Math.ceil(from / HOUR_MS) * HOUR_MS;
  const ticks: number[] = [];
  for (let time = first; time <= to; time += TICK_HOURS * HOUR_MS) ticks.push(time);
  return ticks;
};

export function chartScale(
  from: Date,
  to: Date,
  curves: readonly (readonly CurvePoint[])[],
  fixed: boolean,
): ChartScale {
  const range = rangeOf(curves);
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.height - CHART.top - CHART.bottom;
  const start = from.getTime();
  const span = to.getTime() - start;
  return {
    x: (time) => CHART.left + ((time - start) / span) * plotWidth,
    y: (altitude) => CHART.top + ((range - altitude) / (2 * range)) * plotHeight,
    range,
    gridDegrees: gridOf(range),
    hourTicks: ticksOf(start, to.getTime(), fixed),
  };
}
