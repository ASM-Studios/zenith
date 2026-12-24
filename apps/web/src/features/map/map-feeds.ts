import { CLOUDS, parseLatestCloudTime, parseRadarFrames, RADAR, type RadarFrame } from '@zenith/core';

const TIMEOUT_MS = 10_000;

async function request(url: string): Promise<Response> {
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'omit',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`${url} answered ${response.status}`);
  }
  return response;
}

export async function loadRadarFrames(): Promise<RadarFrame[]> {
  const response = await request(RADAR.framesUrl);
  return parseRadarFrames(await response.json());
}

export async function loadCloudTime(): Promise<string> {
  const response = await request(CLOUDS.capabilitiesUrl);
  return parseLatestCloudTime(await response.text());
}
