import { bodyAltitude, culminations, planetAppearance, riseSet, twilights } from '@zenith/core';
import { describe, expect, test } from 'vitest';
import { skyDay } from './sky-day.ts';
import { dayBounds } from './zoned-day.ts';

const paris = { latitude: 48.8566, longitude: 2.3522 };
const tromso = { latitude: 69.65, longitude: 18.96 };
const parisZone = 'Europe/Paris';
const oslo = 'Europe/Oslo';
const equinoxNoon = new Date('2026-03-20T11:00:00Z');

describe('sky day', () => {
  test('matches the core rise and set times over the local day of the place', () => {
    const { from, to } = dayBounds('2026-03-20', parisZone);

    const sky = skyDay(paris, '2026-03-20', parisZone, equinoxNoon);

    expect(sky.sun.rises).toEqual(riseSet('sun', paris, from, to).rises);
    expect(sky.sun.sets).toEqual(riseSet('sun', paris, from, to).sets);
    expect(sky.sun.presence).toBe('crossing');
  });

  test('matches the core rise, set, culmination and appearance of the chosen planet', () => {
    const { from, to } = dayBounds('2026-03-20', parisZone);

    const sky = skyDay(paris, '2026-03-20', parisZone, equinoxNoon, 'jupiter');

    expect(sky.planet.body).toBe('jupiter');
    expect(sky.planet.rises).toEqual(riseSet('jupiter', paris, from, to).rises);
    expect(sky.planet.sets).toEqual(riseSet('jupiter', paris, from, to).sets);
    expect(sky.planet.culminations).toEqual(culminations('jupiter', paris, from, to));
    expect(sky.planet.appearance).toEqual(planetAppearance('jupiter', equinoxNoon));
    expect(sky.planet.presence).toBe('crossing');
  });

  test('matches the core twilight times for each kind', () => {
    const { from, to } = dayBounds('2026-03-20', parisZone);

    const sky = skyDay(paris, '2026-03-20', parisZone, equinoxNoon);

    expect(sky.twilights.civil.dawns).toEqual(twilights('civil', paris, from, to).dawns);
    expect(sky.twilights.nautical.dusks).toEqual(twilights('nautical', paris, from, to).dusks);
    expect(sky.twilights.astronomical.dawns).toEqual(twilights('astronomical', paris, from, to).dawns);
  });

  test('starts the dark night at dusk and ends it at the next dawn', () => {
    const sky = skyDay(paris, '2026-01-15', parisZone, equinoxNoon);

    expect(sky.night?.start.getTime()).toBe(sky.twilights.astronomical.dusks[0]?.getTime());
    expect(sky.night?.end && sky.night.end > sky.night.start).toBe(true);
  });

  test('leaves the dark night open when no dawn follows the last dusk of the season', () => {
    const sky = skyDay({ latitude: 89, longitude: 0 }, '2026-11-16', 'UTC', new Date('2026-11-16T12:00:00Z'));

    expect(sky.night?.start).toBeDefined();
    expect(sky.night?.end).toBeNull();
  });

  test('reports the polar day of Tromso in June as the Sun staying above the horizon', () => {
    const sky = skyDay(tromso, '2026-06-21', oslo, equinoxNoon);

    expect(sky.sun).toMatchObject({ rises: [], sets: [], presence: 'above' });
    expect(sky.nightPresence).toBe('above');
    expect(sky.night).toBeNull();
  });

  test('reports the polar night of Tromso in December as the Sun staying below the horizon', () => {
    const sky = skyDay(tromso, '2026-12-21', oslo, equinoxNoon);

    expect(sky.sun).toMatchObject({ rises: [], sets: [], presence: 'below' });
    expect(sky.twilights.civil.presence).toBe('crossing');
  });

  test('reads the altitudes at the current time on the current day', () => {
    const sky = skyDay(paris, '2026-03-20', parisZone, equinoxNoon);

    expect(sky.reference).toEqual(equinoxNoon);
    expect(sky.sunAltitude).toBe(bodyAltitude('sun', paris, equinoxNoon));
    expect(sky.moonAltitude).toBe(bodyAltitude('moon', paris, equinoxNoon));
  });

  test('reads the altitudes at local noon on another day', () => {
    const sky = skyDay(paris, '2026-03-25', parisZone, equinoxNoon);

    expect(sky.reference.toISOString()).toBe('2026-03-25T11:00:00.000Z');
  });

  test('names the moon phase of the full moon of 3 March 2026', () => {
    const sky = skyDay(paris, '2026-03-03', parisZone, new Date('2026-03-03T11:00:00Z'));

    expect(sky.moonPhase).toBe('full');
    expect(sky.moonFraction).toBeGreaterThan(0.97);
  });

  test('tells a waxing moon from a waning one', () => {
    const waxing = skyDay(paris, '2026-03-25', parisZone, equinoxNoon);
    const waning = skyDay(paris, '2026-03-10', parisZone, equinoxNoon);

    expect(waxing.moonPhase).toMatch(/^waxing|first/);
    expect(waning.moonPhase).toMatch(/^waning|last/);
  });
});
