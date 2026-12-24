import { expect, it } from 'vitest';
import { mapLabel, radarLegend, utcTime } from './map-text.ts';

it('names each radar color in words', () => {
  expect(radarLegend).toHaveLength(5);
  expect(radarLegend[3]).toEqual({ label: 'Red: heavy', color: '#ff4400' });
});

it('says that the times are in UTC', () => {
  expect(utcTime('2026-12-08T23:30:00.000Z')).toMatch(/^Tue,? 11:30.PM UTC$/);
});

it('describes the map view for screen readers', () => {
  const camera = { center: { latitude: 48.857, longitude: 2.352 }, zoom: 5 };
  expect(mapLabel('Paris', camera)).toBe(
    'Weather map around Paris. Centered on latitude 48.9, longitude 2.4, zoom level 5.',
  );
  expect(mapLabel(null, camera)).toMatch(/^Weather map\. /);
});
