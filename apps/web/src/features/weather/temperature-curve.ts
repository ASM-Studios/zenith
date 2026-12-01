import { HOURLY_CARD_GAP, HOURLY_CARD_WIDTH } from './hourly-layout.ts';
import { temperatureHue } from './temperature-hue.ts';

export const CURVE_HEIGHT = 48;
export const CURVE_PADDING = 6;
const GRADIENT_STOPS = 5;

export interface GradientStop {
  offset: number;
  hue: number;
}

export interface CurveGeometry {
  width: number;
  path: string;
  stops: GradientStop[];
}

function cardCentre(index: number): number {
  return index * (HOURLY_CARD_WIDTH + HOURLY_CARD_GAP) + HOURLY_CARD_WIDTH / 2;
}

function heightOf(celsius: number, min: number, max: number): number {
  const drawable = CURVE_HEIGHT - 2 * CURVE_PADDING;
  return max === min ? CURVE_HEIGHT / 2 : CURVE_PADDING + ((max - celsius) / (max - min)) * drawable;
}

function gradientStops(min: number, max: number): GradientStop[] {
  return Array.from({ length: GRADIENT_STOPS }, (_, index) => {
    const offset = index / (GRADIENT_STOPS - 1);
    return { offset, hue: temperatureHue(max - offset * (max - min)) };
  });
}

export function curveGeometry(temperatures: readonly number[]): CurveGeometry {
  const min = Math.min(...temperatures);
  const max = Math.max(...temperatures);
  const path = temperatures
    .map((celsius, index) => `${index === 0 ? 'M' : 'L'}${cardCentre(index)} ${heightOf(celsius, min, max)}`)
    .join(' ');
  return {
    width: temperatures.length * (HOURLY_CARD_WIDTH + HOURLY_CARD_GAP) - HOURLY_CARD_GAP,
    path,
    stops: gradientStops(min, max),
  };
}
