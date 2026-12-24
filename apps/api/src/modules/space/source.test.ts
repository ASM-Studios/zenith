import { describe, expect, it } from 'vitest';
import { createSpaceWeatherSource } from './source.ts';

describe('createSpaceWeatherSource', () => {
  it('reads NOAA SWPC by default and the demo data offline', () => {
    expect(createSpaceWeatherSource().id).toBe('noaa-swpc');
    expect(createSpaceWeatherSource({ offline: false }).id).toBe('noaa-swpc');
    expect(createSpaceWeatherSource({ offline: true }).id).toBe('zenith-demo');
  });
});
