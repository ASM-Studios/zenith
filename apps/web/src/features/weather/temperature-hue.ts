import type { CSSProperties } from 'react';
import { cssVariables } from './css-variables.ts';

const COLDEST_CELSIUS = 0;
const HOTTEST_CELSIUS = 30;
export const COLD_HUE = 240;
export const HOT_HUE = 0;

const HUE_PER_DEGREE = (COLD_HUE - HOT_HUE) / (HOTTEST_CELSIUS - COLDEST_CELSIUS);

export function temperatureHue(celsius: number): number {
  const clamped = Math.min(HOTTEST_CELSIUS, Math.max(COLDEST_CELSIUS, celsius));
  return COLD_HUE - HUE_PER_DEGREE * (clamped - COLDEST_CELSIUS);
}

export function hueStyle(hue: number): CSSProperties {
  return cssVariables({ '--temperature-hue': hue });
}
