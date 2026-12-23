import { temperatureColors } from '../../theme/palette.ts';

export const CARD_WIDTH = 64;
export const CARD_GAP = 8;
export const SLOT_HEIGHT = 64;
export const POINT_MARGIN = 10;

export type CurvePoint = { x: number; y: number };

export function curvePoints(temperatures: number[]): CurvePoint[] {
  const min = Math.min(...temperatures);
  const span = Math.max(...temperatures) - min;
  const usable = SLOT_HEIGHT - 2 * POINT_MARGIN;
  return temperatures.map((temperature, index) => ({
    x: index * (CARD_WIDTH + CARD_GAP) + CARD_WIDTH / 2,
    y: span === 0 ? SLOT_HEIGHT / 2 : POINT_MARGIN + usable * (1 - (temperature - min) / span),
  }));
}

export function curvePath(points: CurvePoint[]): string {
  const [first, ...rest] = points;
  if (first === undefined) {
    return '';
  }
  return [`M${round(first.x)} ${round(first.y)}`, ...segments(first, first, rest)].join(' ');
}

function segments(before: CurvePoint, from: CurvePoint, rest: CurvePoint[]): string[] {
  const [to, ...others] = rest;
  if (to === undefined) {
    return [];
  }
  const after = others[0] ?? to;
  const c1 = { x: from.x + (to.x - before.x) / 6, y: from.y + (to.y - before.y) / 6 };
  const c2 = { x: to.x - (after.x - from.x) / 6, y: to.y - (after.y - from.y) / 6 };
  const curve = `C${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(to.x)} ${round(to.y)}`;
  return [curve, ...segments(from, to, others)];
}

export function temperatureColor(temperature: number, min: number, max: number): string {
  const ratio = max === min ? 0 : Math.min(Math.max((temperature - min) / (max - min), 0), 1);
  const [coldRed, coldGreen, coldBlue] = channels(temperatureColors.cold);
  const [warmRed, warmGreen, warmBlue] = channels(temperatureColors.warm);
  const mix = (from: number, to: number) =>
    Math.round(from + (to - from) * ratio)
      .toString(16)
      .padStart(2, '0');
  return `#${mix(coldRed, warmRed)}${mix(coldGreen, warmGreen)}${mix(coldBlue, warmBlue)}`;
}

export function gradientStops(temperatures: number[]): { offset: number; color: string }[] {
  const min = Math.min(...temperatures);
  const max = Math.max(...temperatures);
  const last = Math.max(temperatures.length - 1, 1);
  return temperatures.map((temperature, index) => ({
    offset: index / last,
    color: temperatureColor(temperature, min, max),
  }));
}

function channels(hex: string): [number, number, number] {
  const channel = (start: number) => Number.parseInt(hex.slice(start, start + 2), 16);
  return [channel(1), channel(3), channel(5)];
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
