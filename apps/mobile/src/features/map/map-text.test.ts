import { expect, it } from 'vitest';
import { auroraLegend, auroraPeakLines, mapLabel, placeAuroraLine, radarLegend, utcTime } from './map-text.ts';

it('names each radar color in words', () => {
  expect(radarLegend).toHaveLength(5);
  expect(radarLegend[3]).toEqual({ label: 'Red: heavy', color: '#ff4400' });
});

it('writes the aurora colors in the form React Native reads', () => {
  expect(auroraLegend[0]).toEqual({ label: '2 %: faint, rarely seen', color: 'rgba(46, 204, 113, 0.16)' });
});

it('says that the times are in UTC', () => {
  expect(utcTime('2026-12-08T23:30:00.000Z')).toMatch(/^Tue,? 11:30.PM UTC$/);
});

it('describes the strongest aurora of each hemisphere', () => {
  expect(auroraPeakLines([{ latitude: 68, longitude: 20, probabilityPercent: 41 }])).toEqual([
    'Northern hemisphere: up to 41 % near latitude 68°, longitude 20°.',
    'Southern hemisphere: no activity.',
  ]);
});

it('gives the aurora chance of the place as text', () => {
  expect(placeAuroraLine(12.34, '2026-12-08T23:30:00.000Z')).toMatch(
    /^12\.3 % chance of an aurora overhead, forecast for Tue.* UTC\.$/,
  );
});

it('describes the map view for screen readers', () => {
  const camera = { center: { latitude: 48.857, longitude: 2.352 }, zoom: 5 };
  expect(mapLabel('Paris', camera)).toBe(
    'Weather map around Paris. Centered on latitude 48.9, longitude 2.4, zoom level 5.',
  );
  expect(mapLabel(null, camera)).toMatch(/^Weather map\. /);
});
