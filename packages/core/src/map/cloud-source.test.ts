import { expect, it } from 'vitest';
import { cloudCredit } from './cloud-source.ts';

it('credits the clouds with the year of the image, as the EUMETSAT data policy asks', () => {
  expect(cloudCredit('2026-01-15T20:40:00Z').label).toBe('Contains modified EUMETSAT Meteosat data 2026');
});
