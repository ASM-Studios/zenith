import { CURVE_BOTTOM, CURVE_HEIGHT, CURVE_TOP } from './curve-size.ts';
import { HOURLY_CARD_GAP, HOURLY_CARD_WIDTH } from './hourly-layout.ts';
import { type CurveSample, type TemperatureFill, temperatureFills } from './temperature-fills.ts';
import { temperatureHue } from './temperature-hue.ts';

export { CURVE_BOTTOM, CURVE_HEIGHT, CURVE_TOP };
const GRADIENT_STOPS = 5;

export interface GradientStop {
  offset: number;
  hue: number;
}

export interface CurveGeometry {
  width: number;
  path: string;
  ticks: number[];
  fills: TemperatureFill[];
  stops: GradientStop[];
}

function cardCentre(index: number): number {
  return index * (HOURLY_CARD_WIDTH + HOURLY_CARD_GAP) + HOURLY_CARD_WIDTH / 2;
}

export function curveHeights(temperatures: readonly number[]): number[] {
  const min = Math.min(...temperatures);
  const max = Math.max(...temperatures);
  const middle = (CURVE_TOP + CURVE_BOTTOM) / 2;
  return temperatures.map((celsius) =>
    max === min ? middle : CURVE_TOP + ((max - celsius) / (max - min)) * (CURVE_BOTTOM - CURVE_TOP),
  );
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
  const heights = curveHeights(temperatures);
  const samples = temperatures.map((celsius, index): CurveSample => ({
    celsius,
    point: [cardCentre(index), heights[index] ?? 0],
  }));
  return {
    width: temperatures.length * (HOURLY_CARD_WIDTH + HOURLY_CARD_GAP) - HOURLY_CARD_GAP,
    path: samples.map(({ point: [x, y] }, index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' '),
    ticks: samples.map(({ point: [x] }) => x),
    fills: temperatureFills(samples),
    stops: gradientStops(min, max),
  };
}
