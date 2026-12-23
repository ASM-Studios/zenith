import { afterEach, describe, expect, it, vi } from 'vitest';
import { bodyAltitude } from '../ephemeris/altitude.ts';
import { paris, sydney, tromso } from '../ephemeris/test-fixtures.ts';
import { TWILIGHT_ALTITUDE } from '../ephemeris/twilights.ts';
import type { GeoPoint } from '../weather/geo-point.ts';
import { constellationAnchors } from './anchor.ts';
import { loadSkyCatalog } from './catalog.ts';
import { visibleConstellations } from './visibility.ts';

const HOUR_MS = 3_600_000;
const STEP_MINUTES = 10;

const dayFrom = (iso: string, hours = 24) => {
  const from = new Date(iso);
  return { from, to: new Date(from.getTime() + hours * HOUR_MS) };
};

const parisJanuary = dayFrom('2024-01-15T11:00:00Z');
const sydneyJanuary = dayFrom('2024-01-15T02:00:00Z');
const parisJuly = dayFrom('2024-07-15T10:00:00Z');
const tromsoSolstice = dayFrom('2024-06-21T11:00:00Z');

const visibleAt = (position: GeoPoint, interval: { from: Date; to: Date }) =>
  visibleConstellations(position, interval.from, interval.to, { stepMinutes: STEP_MINUTES });

const entryOf = <T extends { constellation: string }>(list: readonly T[], name: string): T => {
  const entry = list.find((candidate) => candidate.constellation === name);
  if (entry === undefined) throw new Error(`missing ${name}`);
  return entry;
};

const darkSampleTimes = (position: GeoPoint, { from, to }: { from: Date; to: Date }): Date[] => {
  const times: Date[] = [];
  for (let time = from.getTime(); time <= to.getTime(); time += STEP_MINUTES * 60_000) {
    const date = new Date(time);
    if (bodyAltitude('sun', position, date) <= TWILIGHT_ALTITUDE.nautical) times.push(date);
  }
  return times;
};

const anchorDeclination = (constellation: string): number =>
  entryOf(constellationAnchors(loadSkyCatalog()), constellation).decDeg;

describe('visibleConstellations', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const parisResult = visibleAt(paris, parisJanuary);

  it('lists Orion due south near its transit altitude from Paris in January', () => {
    const orion = entryOf(parisResult, 'Ori');
    expect(orion.direction).toBe('S');
    expect(Math.abs(orion.azimuth - 180)).toBeLessThan(15);
    const transitAltitude = 90 - paris.latitude + anchorDeclination('Ori');
    expect(Math.abs(orion.altitude - transitAltitude)).toBeLessThan(2);
  });

  it('omits Crux from Paris in January', () => {
    expect(parisResult.find((entry) => entry.constellation === 'Cru')).toBeUndefined();
  });

  it('keeps circumpolar Ursa Minor visible over the whole dark run from Paris', () => {
    const dark = darkSampleTimes(paris, parisJanuary);
    const ursaMinor = entryOf(parisResult, 'UMi');
    expect(ursaMinor.window.from).toEqual(dark.at(0));
    expect(ursaMinor.window.to).toEqual(dark.at(-1));
  });

  it('lists Crux in the southern sky from Sydney', () => {
    const crux = entryOf(visibleAt(sydney, sydneyJanuary), 'Cru');
    expect(['SE', 'S', 'SW']).toContain(crux.direction);
  });

  it('sorts by altitude on an engine without toSorted, such as Hermes', () => {
    vi.spyOn(Array.prototype, 'toSorted').mockImplementation(() => {
      throw new TypeError('toSorted is not a function');
    });

    const altitudes = visibleAt(sydney, sydneyJanuary).map(({ altitude }) => altitude);

    expect(altitudes.length).toBeGreaterThan(1);
    expect(altitudes.every((altitude, index) => index === 0 || altitude <= (altitudes[index - 1] ?? 0))).toBe(true);
  });

  it('omits Orion from Paris in July', () => {
    expect(visibleAt(paris, parisJuly).find((entry) => entry.constellation === 'Ori')).toBeUndefined();
  });

  it('returns nothing under the midnight sun of Tromso', () => {
    expect(visibleAt(tromso, tromsoSolstice)).toEqual([]);
  });

  it('keeps each best time inside its window, above the minimum altitude, sorted by altitude descending', () => {
    expect(parisResult.length).toBeGreaterThan(0);
    for (const entry of parisResult) {
      expect(entry.window.from.getTime()).toBeLessThanOrEqual(entry.bestTime.getTime());
      expect(entry.bestTime.getTime()).toBeLessThanOrEqual(entry.window.to.getTime());
      expect(entry.altitude).toBeGreaterThanOrEqual(15);
    }
    const altitudes = parisResult.map((entry) => entry.altitude);
    expect(altitudes).toEqual(altitudes.toSorted((a, b) => b - a));
  });

  it('lists fewer constellations with a higher minimum altitude', () => {
    const strict = visibleConstellations(paris, parisJanuary.from, parisJanuary.to, { minAltitude: 60 });
    expect(strict.length).toBeLessThan(parisResult.length);
    expect(strict.every((entry) => entry.altitude >= 60)).toBe(true);
  });

  it('keeps the window of the night holding the highest sample over two nights', () => {
    const twoNights = dayFrom('2024-01-15T11:00:00Z', 48);
    const result = visibleConstellations(paris, twoNights.from, twoNights.to, { stepMinutes: 30 });
    const nightSpanMs = 24 * HOUR_MS;
    for (const entry of result) {
      expect(entry.window.to.getTime() - entry.window.from.getTime()).toBeLessThan(nightSpanMs);
    }
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns an empty list when from is not before to', () => {
    expect(visibleConstellations(paris, parisJanuary.to, parisJanuary.from)).toEqual([]);
    expect(visibleConstellations(paris, parisJanuary.from, parisJanuary.from)).toEqual([]);
  });

  it('rejects a step that is not positive', () => {
    expect(() => visibleConstellations(paris, parisJanuary.from, parisJanuary.to, { stepMinutes: 0 })).toThrow(Error);
  });
});
