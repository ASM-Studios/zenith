import { expect, it } from 'vitest';
import { mapLabel } from './map-text.ts';

it('describes the map view for screen readers', () => {
  const camera = { center: { latitude: 48.857, longitude: 2.352 }, zoom: 5 };
  expect(mapLabel('Paris', camera)).toBe(
    'Weather map around Paris. Centered on latitude 48.9, longitude 2.4, zoom level 5.',
  );
  expect(mapLabel(null, camera)).toMatch(/^Weather map\. /);
});
