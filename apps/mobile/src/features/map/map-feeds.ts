import { CLOUDS, parseLatestCloudTime, parseRadarFrames, RADAR, type RadarFrame } from '@zenith/core';
import { requestMapData } from './map-request.ts';

export function loadRadarFrames(): Promise<RadarFrame[]> {
  return requestMapData(RADAR.framesUrl, async (response) => parseRadarFrames(await response.json()));
}

export function loadCloudTime(): Promise<string> {
  return requestMapData(CLOUDS.capabilitiesUrl, async (response) => parseLatestCloudTime(await response.text()));
}
