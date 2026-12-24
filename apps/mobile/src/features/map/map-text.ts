import { auroraColor, auroraLegendStops, auroraPeaks, radarLegendStops, type AuroraGridPoint } from '@zenith/core';
import { formatDecimal, formatInstant } from '../space/space-format.ts';
import type { MapCamera } from './map-camera.ts';

export interface LegendEntry {
  readonly label: string;
  readonly color: string;
}

const radarLabels: Record<(typeof radarLegendStops)[number]['intensity'], string> = {
  veryLight: 'Beige: very light',
  light: 'Blue: light',
  moderate: 'Yellow: moderate',
  heavy: 'Red: heavy',
  extreme: 'Pink: extreme, possible hail',
};

const auroraLabels: Record<(typeof auroraLegendStops)[number]['percent'], string> = {
  2: '2 %: faint, rarely seen',
  18: '18 %: visible threshold',
  50: '50 %: likely',
  90: '90 % and more: very likely',
};

function rgba(percent: number): string {
  const [red, green, blue, alpha] = auroraColor(percent);
  return `rgba(${red}, ${green}, ${blue}, ${(alpha / 255).toFixed(2)})`;
}

export const radarLegend: LegendEntry[] = radarLegendStops.map(({ intensity, color }) => ({
  label: radarLabels[intensity],
  color,
}));

export const auroraLegend: LegendEntry[] = auroraLegendStops.map(({ percent }) => ({
  label: auroraLabels[percent],
  color: rgba(percent),
}));

export function utcTime(instant: string): string {
  return `${formatInstant(instant)} UTC`;
}

function peakLine(hemisphere: string, peak: AuroraGridPoint | null): string {
  if (peak === null) return `${hemisphere} hemisphere: no activity.`;
  const { probabilityPercent, latitude, longitude } = peak;
  return `${hemisphere} hemisphere: up to ${formatDecimal(probabilityPercent)} % near latitude ${latitude}°, longitude ${longitude}°.`;
}

export function auroraPeakLines(points: readonly AuroraGridPoint[]): string[] {
  const { north, south } = auroraPeaks(points);
  return [peakLine('Northern', north), peakLine('Southern', south)];
}

export function placeAuroraLine(probabilityPercent: number, forecastTime: string): string {
  return `${formatDecimal(probabilityPercent)} % chance of an aurora overhead, forecast for ${utcTime(forecastTime)}.`;
}

export function mapLabel(placeName: string | null, { center, zoom }: MapCamera): string {
  const title = placeName === null ? 'Weather map' : `Weather map around ${placeName}`;
  return `${title}. Centered on latitude ${formatDecimal(center.latitude)}, longitude ${formatDecimal(center.longitude)}, zoom level ${zoom}.`;
}
