import { describe, expect, test } from 'vitest';
import { observingNight } from './observing-night.ts';

const paris = { latitude: 48.85, longitude: 2.35 };
const svalbard = { latitude: 78.22, longitude: 15.65 };
const noDawnAfterDusk = { latitude: 80.5, longitude: 0 };
const dawnWithoutDusk = { latitude: 80, longitude: 0 };
const nearPole = { latitude: 89, longitude: 0 };
const HOUR_MS = 3_600_000;

const solarNoon = (iso: string) => new Date(`${iso}T12:00:00Z`);

describe('observing night', () => {
  test('runs from nautical dusk to the next dawn for an evening instant', () => {
    const night = observingNight(paris, new Date('2026-03-20T20:00:00Z'));

    expect(night?.from.toISOString().slice(0, 13)).toBe('2026-03-20T19');
    expect(night?.to.toISOString().slice(0, 13)).toBe('2026-03-21T04');
  });

  test('keeps the night of the previous evening before solar noon', () => {
    const evening = observingNight(paris, new Date('2026-03-20T20:00:00Z'));
    const morning = observingNight(paris, new Date('2026-03-21T09:00:00Z'));

    expect(morning).toEqual(evening);
  });

  test('follows the Sun of the place, whatever its clock', () => {
    const night = observingNight({ latitude: 70, longitude: 180 }, new Date('2026-12-07T13:00:00Z'));

    expect(night?.from.toISOString().slice(0, 13)).toBe('2026-12-07T03');
    expect(night?.to.toISOString().slice(0, 13)).toBe('2026-12-07T19');
  });

  test('is absent when the Sun never gets low enough', () => {
    expect(observingNight(svalbard, new Date('2026-06-21T22:00:00Z'))).toBeNull();
  });

  test('spans solar noon to solar noon in a polar night', () => {
    const night = observingNight(nearPole, new Date('2026-12-21T22:00:00Z'));

    expect(night).not.toBeNull();
    expect(Number(night?.to) - Number(night?.from)).toBe(24 * HOUR_MS);
  });

  test('ends at the next solar noon when no dawn follows the dusk', () => {
    const night = observingNight(noDawnAfterDusk, new Date('2026-11-28T20:00:00Z'));

    expect(night?.from.getTime()).toBeGreaterThan(solarNoon('2026-11-28').getTime());
    expect(night?.to).toEqual(solarNoon('2026-11-29'));
  });

  test('starts at solar noon when the first dawn comes without a dusk', () => {
    const night = observingNight(dawnWithoutDusk, new Date('2026-01-09T20:00:00Z'));

    expect(night?.from).toEqual(solarNoon('2026-01-09'));
    expect(night?.to.getTime()).toBeLessThan(solarNoon('2026-01-10').getTime());
  });
});
