export const HOUR_MS = 3_600_000;

export function wave(time: number, periodHours: number, peakHour: number): number {
  return Math.cos((2 * Math.PI * (time / HOUR_MS - peakHour)) / periodHours);
}

export function roundTo(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function floorTime(time: number, stepMs: number): number {
  return Math.floor(time / stepMs) * stepMs;
}
