import { z } from 'zod';
import { RADAR } from './radar-source.ts';

export interface RadarFrame {
  readonly time: string;
  readonly tileUrl: string;
}

const FRAME_STEP = 2;
const UNIVERSAL_BLUE = 2;
const SMOOTH_WITHOUT_SNOW_COLORS = '1_0';

const RadarFramesSchema = z.object({
  host: z.literal(RADAR.tileHost),
  radar: z.object({
    past: z.array(z.object({ time: z.number().int().positive(), path: z.string().regex(/^\/v2\/radar\/\w+$/) })).min(1),
  }),
});

function tileUrl(host: string, path: string): string {
  return `${host}${path}/${RADAR.tileSize}/{z}/{x}/{y}/${UNIVERSAL_BLUE}/${SMOOTH_WITHOUT_SNOW_COLORS}.png`;
}

export function parseRadarFrames(body: unknown): RadarFrame[] {
  const { host, radar } = RadarFramesSchema.parse(body);
  const oldestFirst = [...radar.past].sort((a, b) => a.time - b.time);
  return oldestFirst
    .filter((_frame, index) => (oldestFirst.length - 1 - index) % FRAME_STEP === 0)
    .map(({ time, path }) => ({ time: new Date(time * 1000).toISOString(), tileUrl: tileUrl(host, path) }));
}
