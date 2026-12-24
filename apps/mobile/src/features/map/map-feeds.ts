import {
  AuroraGridPointSchema,
  AuroraGridSchema,
  CLOUDS,
  parseLatestCloudTime,
  parseRadarFrames,
  RADAR,
  type GeoPoint,
  type RadarFrame,
} from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';
import { fetchSpaceReading } from '../space/space-reading.ts';
import { requestMapData } from './map-request.ts';

type Api = Pick<ApiClient, 'get'>;

const AuroraOvalSchema = AuroraGridSchema.pick({ forecastTime: true }).extend({
  points: AuroraGridPointSchema.array(),
});

const PlaceAuroraSchema = AuroraGridSchema.pick({ forecastTime: true }).extend({
  probabilityPercent: AuroraGridPointSchema.shape.probabilityPercent,
});

export type AuroraOval = ReturnType<typeof AuroraOvalSchema.parse>;

export function loadRadarFrames(): Promise<RadarFrame[]> {
  return requestMapData(RADAR.framesUrl, async (response) => parseRadarFrames(await response.json()));
}

export function loadCloudTime(): Promise<string> {
  return requestMapData(CLOUDS.capabilitiesUrl, async (response) => parseLatestCloudTime(await response.text()));
}

export function loadAuroraOval(api: Api) {
  return fetchSpaceReading(api, '/api/space-weather/aurora/oval', AuroraOvalSchema);
}

export function loadPlaceAurora(api: Api, { latitude, longitude }: GeoPoint) {
  const path = `/api/space-weather/aurora/probability?latitude=${latitude}&longitude=${longitude}`;
  return fetchSpaceReading(api, path, PlaceAuroraSchema);
}
