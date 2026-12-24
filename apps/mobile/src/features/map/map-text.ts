import { radarLegendStops } from '@zenith/core';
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

export const radarLegend: LegendEntry[] = radarLegendStops.map(({ intensity, color }) => ({
  label: radarLabels[intensity],
  color,
}));

export function utcTime(instant: string): string {
  return `${formatInstant(instant)} UTC`;
}

export function mapLabel(placeName: string | null, { center, zoom }: MapCamera): string {
  const title = placeName === null ? 'Weather map' : `Weather map around ${placeName}`;
  return `${title}. Centered on latitude ${formatDecimal(center.latitude)}, longitude ${formatDecimal(center.longitude)}, zoom level ${zoom}.`;
}
