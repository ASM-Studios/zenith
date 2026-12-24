import {
  localDay,
  offersDataType,
  ProviderAttributionSchema,
  timeZoneAt,
  WEATHER_DATA_TYPES,
  type GeoPoint,
  type WeatherDataType,
} from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { fetchWeatherData } from '../../../application/call-provider.ts';
import { createDemoWeatherProvider } from './index.ts';

const HOUR_MS = 3_600_000;
const now = new Date('2026-11-24T12:20:00.000Z');
const paris = { latitude: 48.86, longitude: 2.35 };
const auckland = { latitude: -36.85, longitude: 174.76 };
const kathmandu = { latitude: 27.72, longitude: 85.32 };
const tromso = { latitude: 69.65, longitude: 18.96 };
const southPole = { latitude: -90, longitude: 0 };
const places = [paris, auckland, kathmandu, tromso, southPole];

const read = (dataType: WeatherDataType, location: GeoPoint, at = now) =>
  fetchWeatherData(createDemoWeatherProvider({ now: () => at }), dataType, { location });

const forecastAt = (at: Date, location = paris) =>
  createDemoWeatherProvider({ now: () => at }).getHourly?.({ location });

const daysAt = async (location: GeoPoint) =>
  ((await createDemoWeatherProvider({ now: () => now }).getDaily?.({ location })) ?? []).map(
    ({ condition }) => condition,
  );

const isDayAt = async (location: GeoPoint) =>
  (await createDemoWeatherProvider({ now: () => now }).getCurrent?.({ location }))?.isDay;

describe('createDemoWeatherProvider', () => {
  it('offers every data type anywhere under a name that says it is demo data', () => {
    const provider = createDemoWeatherProvider();

    expect(WEATHER_DATA_TYPES.filter((type) => !offersDataType(provider, type, southPole))).toEqual([]);
    expect(ProviderAttributionSchema.parse(provider.attribution).name).toMatch(/demo data/);
  });

  it.each(WEATHER_DATA_TYPES)('answers valid %s on every continent and at every hour of a day', async (dataType) => {
    const instants = Array.from({ length: 24 }, (_, hour) => new Date(now.getTime() + hour * HOUR_MS));

    const answers = await Promise.all(places.flatMap((place) => instants.map((at) => read(dataType, place, at))));

    expect(answers).toHaveLength(places.length * instants.length);
  });

  it.each(WEATHER_DATA_TYPES)('gives the same %s for the same clock and point', async (dataType) => {
    expect(await read(dataType, paris)).toEqual(await read(dataType, paris));
  });

  it('gives different weather to different places', async () => {
    expect(await read('current', paris)).not.toEqual(await read('current', auckland));
  });

  it('forecasts the 48 hours that start at the current hour', async () => {
    const times = (await forecastAt(now))?.map(({ time }) => time);

    expect(times).toHaveLength(48);
    expect(times?.[0]).toBe('2026-11-24T12:00:00.000Z');
    expect(times?.at(-1)).toBe('2026-11-26T11:00:00.000Z');
  });

  it('keeps the forecast of an hour unchanged when the clock moves on', async () => {
    const earlier = await forecastAt(now);
    const later = await forecastAt(new Date(now.getTime() + 5 * HOUR_MS));

    expect(later?.slice(0, 43)).toEqual(earlier?.slice(5));
  });

  it.each(places)('clears the sky at some hour of every day at $latitude, $longitude', async (place) => {
    const hours = await forecastAt(now, place);
    const clearest = [hours?.slice(0, 24), hours?.slice(24)].map((day) =>
      Math.min(...(day ?? []).map(({ cloudCoverPercent }) => cloudCoverPercent ?? 100)),
    );

    expect(Math.max(...clearest)).toBeLessThanOrEqual(25);
  });

  it('mixes wet and dry days, with snow in the Arctic winter and rain in the southern summer', async () => {
    const arctic = await daysAt(tromso);
    const southern = await daysAt(auckland);

    expect(arctic).toContain('snow');
    expect(southern).toContain('rain');
    expect(southern.some((condition) => condition === 'cloudy' || condition === 'partly-cloudy')).toBe(true);
  });

  it.each(places)('forecasts 7 days from the local date at $latitude, $longitude', async (place) => {
    const at = new Date('2026-11-24T23:30:00.000Z');
    const days = await createDemoWeatherProvider({ now: () => at }).getDaily?.({ location: place });

    expect(days).toHaveLength(7);
    expect(days?.[0]?.date).toBe(localDay(at, timeZoneAt(place)));
    expect(new Set(days?.map(({ date }) => date)).size).toBe(7);
  });

  it('tells day from night by the Sun at the point', async () => {
    expect(await isDayAt(paris)).toBe(true);
    expect(await isDayAt(auckland)).toBe(false);
  });

  it('always has one alert in progress, titled as a demo', async () => {
    const at = new Date('2026-11-24T23:59:00.000Z');
    const alerts = await createDemoWeatherProvider({ now: () => at }).getAlerts?.({ location: paris });

    expect(alerts).toHaveLength(1);
    expect(alerts?.[0]?.title).toMatch(/^Demo/);
    expect(Date.parse(alerts?.[0]?.startsAt ?? '')).toBeLessThanOrEqual(at.getTime());
    expect(Date.parse(alerts?.[0]?.endsAt ?? '')).toBeGreaterThan(at.getTime());
  });

  it('follows the system clock unless one is given', async () => {
    const before = Date.now();
    const current = await createDemoWeatherProvider().getCurrent?.({ location: paris });

    expect(before - Date.parse(current?.time ?? '')).toBeLessThan(HOUR_MS / 4);
  });
});
