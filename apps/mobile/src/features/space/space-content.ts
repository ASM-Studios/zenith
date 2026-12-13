import { kpLevel, type HemisphericPower, type Kp, type KpLevel, type SolarFlare, type SolarWind } from '@zenith/core';
import { formatDecimal, formatInstant } from './space-format.ts';

export type PanelContent = { lines: string[]; legend: string };

const FORECAST_ENTRIES = 8;
const LATEST_FLARES = 5;
const NO_DATA = 'No data';

const kpLevelText: Record<KpLevel, string> = {
  quiet: 'quiet',
  unsettled: 'unsettled',
  active: 'active',
  g1: 'minor storm (G1)',
  g2: 'moderate storm (G2)',
  g3: 'strong storm (G3)',
  g4: 'severe storm (G4)',
  g5: 'extreme storm (G5)',
};

function withoutFinalPeriod(text: string): string {
  return text.replace(/\.$/, '');
}

function measure(value: number | null, format: (value: number) => string): string {
  return value === null ? NO_DATA : format(value);
}

export function kpContent({ current, forecast }: Kp): PanelContent {
  return {
    lines: [
      `Kp ${formatDecimal(current.kp)}: ${kpLevelText[kpLevel(current.kp)]}`,
      ...forecast
        .slice(0, FORECAST_ENTRIES)
        .map((entry) => `${formatInstant(entry.time)}: Kp ${formatDecimal(entry.kp)} (${entry.status})`),
    ],
    legend: 'Kp runs from 0 to 9. From 5 the field is stormy and auroras reach lower latitudes.',
  };
}

export function solarWindContent(wind: SolarWind): PanelContent {
  return {
    lines: [
      `Measured ${formatInstant(wind.time)}`,
      `Speed: ${measure(wind.speedKmPerSecond, (value) => `${formatDecimal(value, 0)} km/s`)}`,
      `Density: ${measure(wind.densityPerCubicCentimeter, (value) => `${formatDecimal(value)} per cm³`)}`,
      `Magnetic field Bz: ${measure(wind.bzNanotesla, (value) => `${formatDecimal(value)} nT`)}`,
    ],
    legend: 'A fast wind and a negative Bz (pointing south) open the way for auroras.',
  };
}

export function flaresContent(flares: readonly SolarFlare[]): PanelContent {
  const latest = [...flares]
    .sort((first, second) => Date.parse(second.beginTime) - Date.parse(first.beginTime))
    .slice(0, LATEST_FLARES);
  return {
    lines:
      latest.length === 0
        ? ['No flare reported recently.']
        : latest.map((flare) => `Class ${flare.classification}, began ${formatInstant(flare.beginTime)}`),
    legend: 'Classes run A, B, C, M, X from the weakest to the strongest.',
  };
}

export function hemisphericPowerContent(power: HemisphericPower): PanelContent {
  return {
    lines: [
      `Forecast for ${formatInstant(power.forecastTime)}`,
      `Northern hemisphere: ${formatDecimal(power.northGigawatts)} GW`,
      `Southern hemisphere: ${formatDecimal(power.southGigawatts)} GW`,
    ],
    legend: 'Energy that particles deposit in each polar region. Higher means a brighter, wider oval.',
  };
}

export function panelAccessibilityLabel(title: string, { lines, legend }: PanelContent): string {
  return `${title}: ${lines.map(withoutFinalPeriod).join('; ')}. ${legend}`;
}
