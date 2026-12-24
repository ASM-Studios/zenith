import { describe, expect, it } from 'vitest';
import { parseRadarFrames } from './radar-frames.ts';

const START = Date.UTC(2026, 0, 15, 21) / 1000;

function body(count: number, host = 'https://tilecache.rainviewer.com') {
  const past = Array.from({ length: count }, (_, index) => ({
    time: START + index * 600,
    path: `/v2/radar/f${index}`,
  }));
  return { host, radar: { past: past.toReversed(), nowcast: [] } };
}

describe('parseRadarFrames', () => {
  it('keeps one frame every 20 minutes, oldest first and always the latest', () => {
    const times = parseRadarFrames(body(6)).map((frame) => frame.time);
    expect(times).toEqual(['2026-01-15T21:10:00.000Z', '2026-01-15T21:30:00.000Z', '2026-01-15T21:50:00.000Z']);
  });

  it('builds a 512 pixel tile address in the one colour scheme RainViewer still serves', () => {
    expect(parseRadarFrames(body(1))[0]?.tileUrl).toBe(
      'https://tilecache.rainviewer.com/v2/radar/f0/512/{z}/{x}/{y}/2/1_0.png',
    );
  });

  it('refuses a tile host the security policy does not allow', () => {
    expect(() => parseRadarFrames(body(1, 'https://tiles.example'))).toThrow('host');
  });

  it('refuses an answer without any frame', () => {
    expect(() => parseRadarFrames(body(0))).toThrow('past');
  });
});
