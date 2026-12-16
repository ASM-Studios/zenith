import { bodyAltitude } from '../ephemeris/altitude.ts';
import { describe, expect, test } from 'vitest';
import { altitudeCurve } from './altitude-curve.ts';

const paris = { latitude: 48.8566, longitude: 2.3522 };
const from = new Date('2026-03-19T23:00:00Z');
const to = new Date('2026-03-20T23:00:00Z');

describe('altitude curve', () => {
  test('samples the window every ten minutes, both ends included', () => {
    const curve = altitudeCurve('sun', paris, from, to);

    expect(curve).toHaveLength(145);
    expect(curve[0]?.time).toBe(from.getTime());
    expect(curve.at(-1)?.time).toBe(to.getTime());
  });

  test('holds the altitude of the core at each sample', () => {
    const [first, second] = altitudeCurve('moon', paris, from, to);

    expect(first?.altitude).toBe(bodyAltitude('moon', paris, from));
    expect(second?.altitude).toBe(bodyAltitude('moon', paris, new Date(from.getTime() + 600_000)));
  });

  test('rises above the horizon at midday and sinks below it at midnight', () => {
    const curve = altitudeCurve('sun', paris, from, to);
    const altitudes = curve.map((point) => point.altitude);

    expect(Math.max(...altitudes)).toBeGreaterThan(30);
    expect(Math.min(...altitudes)).toBeLessThan(-30);
  });
});
