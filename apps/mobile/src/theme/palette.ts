export type Palette = {
  background: string;
  surface: string;
  subtle: string;
  tile: string;
  inverse: string;
  text: string;
  mutedText: string;
  onInverse: string;
  onInverseMuted: string;
  border: string;
  accent: string;
};

export const darkPalette: Palette = {
  background: '#0f1115',
  surface: '#171a20',
  subtle: '#1f232b',
  tile: '#171a20',
  inverse: '#12161c',
  text: '#f2f4f8',
  mutedText: '#a3acbb',
  onInverse: '#f2f4f8',
  onInverseMuted: '#a3acbb',
  border: '#272c36',
  accent: '#6aa6ff',
};

export const lightPalette: Palette = {
  background: '#f5f7fa',
  surface: '#ffffff',
  subtle: '#eef1f6',
  tile: '#f5f7fa',
  inverse: '#12161c',
  text: '#12161c',
  mutedText: '#4a5565',
  onInverse: '#f2f4f8',
  onInverseMuted: '#a3acbb',
  border: '#e3e7ee',
  accent: '#2f6fed',
};

export const conditionColors = {
  sun: '#e8a10c',
  cloud: '#7b8798',
  rain: '#2f7fd8',
} as const;

export const temperatureColors = {
  cold: '#2f7fd8',
  warm: '#d32f2f',
} as const;
