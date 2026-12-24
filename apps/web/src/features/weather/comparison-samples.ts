import type { HourlyForecast } from '@zenith/core';

const HOUR_MS = 3_600_000;
export const COMPARISON_HOURS = 48;

export interface TemperatureSample {
  time: number;
  celsius: number;
}

export interface ComparisonRow {
  time: number;
  temperatures: (number | null)[];
}

export function comparisonHours(now: Date): number[] {
  const first = Math.floor(now.getTime() / HOUR_MS) * HOUR_MS;
  return Array.from({ length: COMPARISON_HOURS }, (_, index) => first + index * HOUR_MS);
}

export function samplesFrom(hours: readonly HourlyForecast[], now: Date): TemperatureSample[] {
  const [first = 0] = comparisonHours(now);
  const end = first + COMPARISON_HOURS * HOUR_MS;
  return hours
    .map((hour) => ({ time: Date.parse(hour.time), celsius: hour.temperatureCelsius }))
    .filter(({ time }) => time >= first && time < end)
    .toSorted((a, b) => a.time - b.time);
}

export function comparisonRows(series: readonly (readonly TemperatureSample[])[]): ComparisonRow[] {
  const byInstant = series.map((samples) => new Map(samples.map(({ time, celsius }) => [time, celsius])));
  const instants = new Set(byInstant.flatMap((temperatures) => [...temperatures.keys()]));
  return [...instants]
    .toSorted((a, b) => a - b)
    .map((time) => ({ time, temperatures: byInstant.map((temperatures) => temperatures.get(time) ?? null) }));
}

export function unbrokenRuns(samples: readonly TemperatureSample[]): TemperatureSample[][] {
  const runs: TemperatureSample[][] = [];
  for (const sample of samples) {
    const run = runs.at(-1);
    const previous = run?.at(-1);
    if (run && previous && sample.time - previous.time <= HOUR_MS) {
      run.push(sample);
    } else {
      runs.push([sample]);
    }
  }
  return runs;
}
