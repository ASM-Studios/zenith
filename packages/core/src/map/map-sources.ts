export interface MapCredit {
  readonly label: string;
  readonly url: string;
}

export const MAP_MIN_ZOOM = 2;
export const MAP_MAX_ZOOM = 10;

export const BASE_MAP = {
  tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  credit: { label: '© OpenStreetMap contributors', url: 'https://www.openstreetmap.org/copyright' },
} as const;
