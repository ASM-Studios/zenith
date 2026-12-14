import type { AlertType } from '@zenith/core';

interface Phenomenon {
  type: AlertType;
  name: string;
}

const PHENOMENA: Record<string, Phenomenon> = {
  '1': { type: 'wind', name: 'wind' },
  '2': { type: 'rain', name: 'rain' },
  '3': { type: 'thunderstorm', name: 'thunderstorms' },
  '4': { type: 'flood', name: 'floods' },
  '5': { type: 'snow-ice', name: 'snow and ice' },
  '6': { type: 'heat', name: 'heat wave' },
  '7': { type: 'cold', name: 'extreme cold' },
  '8': { type: 'avalanche', name: 'avalanches' },
  '9': { type: 'coastal', name: 'waves and submersion' },
};

export function phenomenonOf(id: string): Phenomenon {
  return PHENOMENA[id] ?? { type: 'other', name: `phenomenon ${id}` };
}
