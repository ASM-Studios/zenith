import { MAP_MAX_ZOOM, MAP_MIN_ZOOM, type GeoPoint } from '@zenith/core';

export interface MapCamera {
  readonly center: GeoPoint;
  readonly zoom: number;
}

export interface MapSize {
  readonly width: number;
  readonly height: number;
}

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

const WORLD_SIZE_AT_ZOOM_0 = 256;
const MAX_LATITUDE = 85.0511287798066;
const PLACE_ZOOM = 5;
const DEFAULT_CAMERA: MapCamera = { center: { latitude: 48, longitude: 10 }, zoom: 4 };

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

export function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}

export function worldSize(zoom: number): number {
  return WORLD_SIZE_AT_ZOOM_0 * 2 ** zoom;
}

export function project({ latitude, longitude }: GeoPoint, zoom: number): ScreenPoint {
  const size = worldSize(zoom);
  const radians = (clamp(latitude, -MAX_LATITUDE, MAX_LATITUDE) * Math.PI) / 180;
  return {
    x: ((longitude + 180) / 360) * size,
    y: ((1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2) * size,
  };
}

export function unproject({ x, y }: ScreenPoint, zoom: number): GeoPoint {
  const size = worldSize(zoom);
  const northing = Math.PI * (1 - (2 * clamp(y, 0, size)) / size);
  return {
    latitude: (Math.atan(Math.sinh(northing)) * 180) / Math.PI,
    longitude: (wrap(x, size) / size) * 360 - 180,
  };
}

export function cameraFor(place: GeoPoint | null): MapCamera {
  if (place === null) return DEFAULT_CAMERA;
  return { center: { latitude: place.latitude, longitude: place.longitude }, zoom: PLACE_ZOOM };
}

export function moveCamera({ center, zoom }: MapCamera, dx: number, dy: number): MapCamera {
  const { x, y } = project(center, zoom);
  return { center: unproject({ x: x + dx, y: y + dy }, zoom), zoom };
}

export function zoomCamera({ center, zoom }: MapCamera, steps: number): MapCamera {
  return { center, zoom: clamp(zoom + steps, MAP_MIN_ZOOM, MAP_MAX_ZOOM) };
}

export function screenOrigin({ center, zoom }: MapCamera, { width, height }: MapSize): ScreenPoint {
  const { x, y } = project(center, zoom);
  return { x: Math.round(x - width / 2), y: Math.round(y - height / 2) };
}

export function screenPosition(point: GeoPoint, camera: MapCamera, size: MapSize): ScreenPoint {
  const world = worldSize(camera.zoom);
  const target = project(point, camera.zoom);
  const center = project(camera.center, camera.zoom);
  const nearestCopy = wrap(target.x - center.x + world / 2, world) - world / 2;
  return { x: size.width / 2 + nearestCopy, y: size.height / 2 + target.y - center.y };
}
