import { CURVE_HEIGHT } from './curve-size.ts';

export const MILD_CELSIUS = 15;

export type Point = [number, number];

export interface CurveSample {
  celsius: number;
  point: Point;
}

export interface TemperatureFill {
  cold: boolean;
  path: string;
}

interface Run {
  cold: boolean;
  points: Point[];
}

function crossing(from: CurveSample, to: CurveSample): Point {
  const share = (MILD_CELSIUS - from.celsius) / (to.celsius - from.celsius);
  return [from.point[0] + share * (to.point[0] - from.point[0]), from.point[1] + share * (to.point[1] - from.point[1])];
}

function runsOf(samples: readonly CurveSample[]): Run[] {
  const runs: Run[] = [];
  let previous: CurveSample | undefined;
  for (const sample of samples) {
    const cold = sample.celsius < MILD_CELSIUS;
    const current = runs.at(-1);
    if (current === undefined || previous === undefined) {
      runs.push({ cold, points: [sample.point] });
    } else if (current.cold === cold) {
      current.points.push(sample.point);
    } else {
      const edge = crossing(previous, sample);
      current.points.push(edge);
      runs.push({ cold, points: [edge, sample.point] });
    }
    previous = sample;
  }
  return runs;
}

function area(points: readonly Point[], edge: number): string {
  const first = points[0]?.[0] ?? 0;
  const last = points.at(-1)?.[0] ?? first;
  const curve = points.map(([x, y]) => `L${x} ${y}`).join(' ');
  return `M${first} ${edge} ${curve} L${last} ${edge} Z`;
}

export function temperatureFills(samples: readonly CurveSample[]): TemperatureFill[] {
  return runsOf(samples).map(({ cold, points }) => ({ cold, path: area(points, cold ? CURVE_HEIGHT : 0) }));
}
