import { formatDecimal } from '../space/space-format.ts';
import type { MapCamera } from './map-camera.ts';

export function mapLabel(placeName: string | null, { center, zoom }: MapCamera): string {
  const title = placeName === null ? 'Weather map' : `Weather map around ${placeName}`;
  return `${title}. Centered on latitude ${formatDecimal(center.latitude)}, longitude ${formatDecimal(center.longitude)}, zoom level ${zoom}.`;
}
