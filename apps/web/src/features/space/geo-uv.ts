export interface SphereUv {
  u: number;
  v: number;
}

export type SpherePoint = readonly [x: number, y: number, z: number];

const DEGREES = Math.PI / 180;

export function lonLatToUv(longitude: number, latitude: number): SphereUv {
  return { u: (longitude + 180) / 360, v: (latitude + 90) / 180 };
}

export function lonLatToPoint(longitude: number, latitude: number, radius = 1): SpherePoint {
  const azimuth = lonLatToUv(longitude, latitude).u * 2 * Math.PI;
  const ring = radius * Math.cos(latitude * DEGREES);
  return [-ring * Math.cos(azimuth), radius * Math.sin(latitude * DEGREES), ring * Math.sin(azimuth)];
}
