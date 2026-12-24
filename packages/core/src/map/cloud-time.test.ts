import { describe, expect, it } from 'vitest';
import { parseLatestCloudTime } from './cloud-time.ts';

describe('parseLatestCloudTime', () => {
  it('reads the latest image time of the layer', () => {
    const xml =
      '<Layer><Dimension name="time" default="2026-01-15T20:40:00Z" units="ISO8601" nearestValue="1">x</Dimension></Layer>';
    expect(parseLatestCloudTime(xml)).toBe('2026-01-15T20:40:00Z');
  });

  it.each(['<Layer/>', '<Dimension name="time" default="current">'])('refuses %s, which gives no instant', (xml) => {
    expect(() => parseLatestCloudTime(xml)).toThrow('invalid');
  });
});
