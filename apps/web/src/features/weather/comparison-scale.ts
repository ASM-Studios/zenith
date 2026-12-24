import type { TemperatureSample } from './comparison-samples.ts';

export const COMPARISON_CHART = { width: 688, height: 260, left: 48, right: 12, top: 12, bottom: 44 };

const DEGREE_STEPS = [1, 2, 5, 10] as const;
const LARGEST_STEP = 20;
const MAX_INTERVALS = 5;

export interface ComparisonScale {
  x: (time: number) => number;
  y: (celsius: number) => number;
  degrees: number[];
}

function degreeLines(temperatures: readonly number[]): number[] {
  const min = Math.min(...temperatures);
  const max = Math.max(...temperatures);
  const step = DEGREE_STEPS.find((candidate) => (max - min) / candidate <= MAX_INTERVALS) ?? LARGEST_STEP;
  const lowest = Math.floor(min / step);
  const highest = Math.max(Math.ceil(max / step), lowest + 1);
  return Array.from({ length: highest - lowest + 1 }, (_, index) => (lowest + index) * step);
}

export function comparisonScale(samples: readonly TemperatureSample[], hours: readonly number[]): ComparisonScale {
  const { width, height, left, right, top, bottom } = COMPARISON_CHART;
  const degrees = degreeLines(samples.map(({ celsius }) => celsius));
  const coldest = Math.min(...degrees);
  const warmest = Math.max(...degrees);
  const first = Math.min(...hours);
  const last = Math.max(...hours);
  return {
    x: (time) => left + ((time - first) / (last - first)) * (width - left - right),
    y: (celsius) => top + ((warmest - celsius) / (warmest - coldest)) * (height - top - bottom),
    degrees,
  };
}
