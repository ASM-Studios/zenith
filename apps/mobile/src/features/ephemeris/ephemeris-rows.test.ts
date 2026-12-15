import { dayBounds, formatClock, riseSet, skyDay, twilights } from '@zenith/core';
import { describe, expect, test } from 'vitest';
import { ephemerisSections } from './ephemeris-rows.ts';

const paris = { latitude: 48.8566, longitude: 2.3522 };
const tromso = { latitude: 69.65, longitude: 18.96 };
const longyearbyen = { latitude: 78.2, longitude: 15.6 };
const pole = { latitude: 86, longitude: 16 };
const parisZone = 'Europe/Paris';
const osloZone = 'Europe/Oslo';
const equinoxNoon = new Date('2026-03-20T11:00:00Z');

const only = (dates: Date[]): Date => {
  const [first] = dates;
  if (!first) throw new Error('expected a time');
  return first;
};

const sectionsOf = (position: typeof paris, day: string, zone: string, now = equinoxNoon) =>
  ephemerisSections(skyDay(position, day, zone, now), zone);

const rowsOf = (sections: ReturnType<typeof sectionsOf>, title: string) => {
  const section = sections.find((candidate) => candidate.title === title);
  if (!section) throw new Error(`missing section ${title}`);
  return Object.fromEntries(section.rows.map((row) => [row.label, row.value]));
};

describe('ephemeris sections', () => {
  test('shows the Sun times of the core in the time zone of the place', () => {
    const { from, to } = dayBounds('2026-03-20', parisZone);
    const { rises, sets } = riseSet('sun', paris, from, to);

    const sun = rowsOf(sectionsOf(paris, '2026-03-20', parisZone), 'Sun');

    expect(sun['Sunrise']).toBe(formatClock(only(rises), 'en', parisZone));
    expect(sun['Sunset']).toBe(formatClock(only(sets), 'en', parisZone));
  });

  test('shows the nautical dawn of the core', () => {
    const { from, to } = dayBounds('2026-03-20', parisZone);
    const { dawns } = twilights('nautical', paris, from, to);

    const nautical = rowsOf(sectionsOf(paris, '2026-03-20', parisZone), 'Nautical twilight');

    expect(nautical['Dawn']).toBe(formatClock(only(dawns), 'en', parisZone));
  });

  test('shows the start and end of the dark night', () => {
    const night = rowsOf(sectionsOf(paris, '2026-01-15', parisZone), 'Dark night');

    expect(night['Night']).toMatch(/^From \d\d:\d\d [AP]M to \d\d:\d\d [AP]M$/);
  });

  test('shows only the start of a dark night that has no end', () => {
    const night = rowsOf(sectionsOf(pole, '2026-12-02', 'UTC'), 'Dark night');

    expect(night['Night']).toMatch(/^From \d\d:\d\d [AP]M$/);
  });

  test('says polar day instead of leaving the Sun times empty', () => {
    const sun = rowsOf(sectionsOf(tromso, '2026-06-21', osloZone), 'Sun');

    expect(sun).toEqual({ 'Polar day': 'The Sun stays above the horizon all day.' });
  });

  test('says polar night instead of leaving the Sun times empty', () => {
    const sun = rowsOf(sectionsOf(tromso, '2026-12-21', osloZone), 'Sun');

    expect(sun).toEqual({ 'Polar night': 'The Sun stays below the horizon all day.' });
  });

  test('says there is no dark night when the Sun stays above the astronomical limit', () => {
    const night = rowsOf(sectionsOf(tromso, '2026-06-21', osloZone), 'Dark night');

    expect(night['Night']).toBe('No dark night: the Sun stays above -18° all day.');
  });

  test('says it stays dark all day near the pole in midwinter', () => {
    const night = rowsOf(sectionsOf(pole, '2026-12-21', 'UTC'), 'Dark night');

    expect(night['Night']).toBe('Dark all day: the Sun stays below -18°.');
  });

  test('says the twilight limit is never crossed during polar day', () => {
    const civil = rowsOf(sectionsOf(tromso, '2026-06-21', osloZone), 'Civil twilight');

    expect(civil).toEqual({ Sun: 'Stays above -6° all day.' });
  });

  test('says the twilight limit is never crossed during polar night', () => {
    const astronomical = rowsOf(sectionsOf(pole, '2026-12-21', 'UTC'), 'Astronomical twilight');

    expect(astronomical).toEqual({ Sun: 'Stays below -18° all day.' });
  });

  test('says there is no moonset on a day when the Moon only rises', () => {
    const moon = rowsOf(sectionsOf(paris, '2026-03-22', parisZone), 'Moon');

    expect(moon['Moonset']).toBe('None this day');
  });

  test('says there is no moonrise on a day when the Moon only sets', () => {
    const moon = rowsOf(sectionsOf(paris, '2026-03-08', parisZone), 'Moon');

    expect(moon['Moonrise']).toBe('None this day');
  });

  test('says the Moon stays above the horizon on a day it never sets', () => {
    const moon = rowsOf(sectionsOf(tromso, '2026-01-01', osloZone), 'Moon');

    expect(moon).toEqual({ Moon: 'The Moon stays above the horizon all day.' });
  });

  test('says the Moon stays below the horizon on a day it never rises', () => {
    const moon = rowsOf(sectionsOf(tromso, '2026-01-13', osloZone), 'Moon');

    expect(moon).toEqual({ Moon: 'The Moon stays below the horizon all day.' });
  });

  test('says none when the astronomical twilight only ends on the day', () => {
    const night = rowsOf(sectionsOf(longyearbyen, '2026-03-04', 'Arctic/Longyearbyen'), 'Dark night');

    expect(night['Night']).toBe('None this day');
  });

  test('names the moon phase of the full moon of 3 March 2026 and its illumination', () => {
    const now = new Date('2026-03-03T12:00:00Z');
    const sections = sectionsOf(paris, '2026-03-03', parisZone, now);
    const current = sections.at(-1);

    expect(current?.title).toBe(`At ${formatClock(now, 'en', parisZone)}`);
    expect(current?.rows.find((row) => row.label === 'Moon phase')?.value).toBe('Full Moon');
    expect(current?.rows.find((row) => row.label === 'Moon illumination')?.value).toMatch(/^(99|100)%$/);
  });

  test('reads the altitudes at local noon on another day', () => {
    const sections = sectionsOf(paris, '2026-03-21', parisZone);

    expect(sections.at(-1)?.title).toBe(`At ${formatClock(new Date('2026-03-21T11:00:00Z'), 'en', parisZone)}`);
  });
});
