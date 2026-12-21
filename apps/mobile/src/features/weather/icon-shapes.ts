import { conditionColors } from '../../theme/palette.ts';

export type IconName =
  | 'sun'
  | 'cloud-sun'
  | 'cloud'
  | 'cloud-rain'
  | 'cloud-fog'
  | 'cloud-drizzle'
  | 'cloud-snow'
  | 'cloud-sleet'
  | 'cloud-lightning'
  | 'map-pin';

export type IconShape = { grid: 20 | 24; color: string | null; paths: readonly string[] };

const cloud24 = 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242';

export const iconShapes: Record<IconName, IconShape> = {
  sun: {
    grid: 20,
    color: conditionColors.sun,
    paths: [
      'M13.33 10A3.33 3.33 0 1 1 6.67 10A3.33 3.33 0 1 1 13.33 10',
      'M10 1.67L10 3.33M10 16.67L10 18.33M4.08 4.08L5.25 5.25M14.75 14.75L15.92 15.92M1.67 10L3.33 10M16.67 10L18.33 10M5.25 14.75L4.08 15.92M15.92 4.08L14.75 5.25',
    ],
  },
  'cloud-sun': {
    grid: 20,
    color: conditionColors.sun,
    paths: [
      'M10 1.67L10 3.33M4.08 4.08L5.25 5.25M16.67 10L18.33 10M15.92 4.08L14.75 5.25M13.25 10.5C13.44 9.24 12.9 7.98 11.86 7.26C10.81 6.53 9.45 6.46 8.33 7.08M10.83 18.33L5.83 18.33C3.64 18.33 1.82 16.63 1.68 14.45C1.53 12.26 3.1 10.33 5.28 10.04C7.45 9.74 9.48 11.19 9.92 13.33L10.83 13.33C12.21 13.33 13.33 14.45 13.33 15.83C13.33 17.21 12.21 18.33 10.83 18.33L10.83 18.33',
    ],
  },
  cloud: {
    grid: 20,
    color: conditionColors.cloud,
    paths: [
      'M14.58 15.83L7.5 15.83C4.5 15.84 1.98 13.56 1.69 10.57C1.4 7.58 3.42 4.85 6.37 4.28C9.32 3.7 12.22 5.45 13.08 8.33L14.58 8.33C16.65 8.33 18.33 10.01 18.33 12.08C18.33 14.15 16.65 15.83 14.58 15.83L14.58 15.83',
    ],
  },
  'cloud-rain': {
    grid: 20,
    color: conditionColors.rain,
    paths: [
      'M3.33 12.42C1.63 10.69 1.18 8.08 2.2 5.88C3.21 3.67 5.49 2.33 7.91 2.51C10.33 2.68 12.39 4.34 13.08 6.67L14.58 6.67C16.21 6.69 17.64 7.76 18.12 9.32C18.6 10.88 18.01 12.57 16.67 13.5M13.33 11.67L13.33 16.67M6.67 11.67L6.67 16.67M10 13.33L10 18.33',
    ],
  },
  'cloud-fog': { grid: 24, color: conditionColors.cloud, paths: [cloud24, 'M16 17H7', 'M17 21H9'] },
  'cloud-drizzle': {
    grid: 24,
    color: conditionColors.rain,
    paths: [cloud24, 'M8 19v1', 'M8 14v1', 'M16 19v1', 'M16 14v1', 'M12 21v1', 'M12 16v1'],
  },
  'cloud-snow': {
    grid: 24,
    color: conditionColors.rain,
    paths: [cloud24, 'M8 15h.01', 'M8 19h.01', 'M12 17h.01', 'M12 21h.01', 'M16 15h.01', 'M16 19h.01'],
  },
  'cloud-sleet': {
    grid: 24,
    color: conditionColors.rain,
    paths: [cloud24, 'M8 15v2', 'M8 21h.01', 'M12 17v2', 'M16 15v2', 'M16 21h.01'],
  },
  'cloud-lightning': {
    grid: 24,
    color: conditionColors.sun,
    paths: ['M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973', 'm13 12-3 5h4l-3 5'],
  },
  'map-pin': {
    grid: 20,
    color: null,
    paths: [
      'M16.67 8.33C16.67 12.5 12.08 16.83 10.5 18.17C10.2 18.39 9.8 18.39 9.5 18.17C7.92 16.83 3.33 12.5 3.33 8.33C3.33 4.65 6.32 1.67 10 1.67C13.68 1.67 16.67 4.65 16.67 8.33',
      'M12.5 8.33A2.5 2.5 0 1 1 7.5 8.33A2.5 2.5 0 1 1 12.5 8.33',
    ],
  },
};
