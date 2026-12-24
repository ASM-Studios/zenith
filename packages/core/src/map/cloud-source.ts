import type { MapCredit } from './map-sources.ts';

export const CLOUDS = {
  capabilitiesUrl:
    'https://view.eumetsat.int/geoserver/mtg_fd/ir105_hrfi/ows?service=WMS&version=1.3.0&request=GetCapabilities',
  wmsUrl: 'https://view.eumetsat.int/geoserver/wms',
  wmsLayer: 'mtg_fd:ir105_hrfi',
  tileSize: 512,
  bounds: { south: -70, west: -70, north: 70, east: 70 },
} as const;

export function cloudCredit(time: string): MapCredit {
  return {
    label: `Contains modified EUMETSAT Meteosat data ${new Date(time).getUTCFullYear()}`,
    url: 'https://www.eumetsat.int/',
  };
}
