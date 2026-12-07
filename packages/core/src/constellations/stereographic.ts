import type { HorizontalPosition } from '../ephemeris/types.ts';

export interface SkyPoint {
  x: number;
  y: number;
}

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const projectStereographic = ({ altitude, azimuth }: HorizontalPosition): SkyPoint => {
  const radius = Math.tan(toRadians(90 - altitude) / 2);
  const azimuthRadians = toRadians(azimuth);
  return { x: -radius * Math.sin(azimuthRadians), y: -radius * Math.cos(azimuthRadians) };
};
