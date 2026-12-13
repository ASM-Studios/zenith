import { describe, expect, it } from 'vitest';
import { skyVisibility, type SkyVisibilityInput } from './sky-visibility.ts';

const darkClearNight: SkyVisibilityInput = {
  cloudOpacity: 0,
  sunAltitude: -40,
  moonAltitude: -20,
  moonIlluminatedFraction: 0.5,
  lightPollutionRatio: 0,
};

describe('skyVisibility', () => {
  it('is one on a dark clear night', () => {
    expect(skyVisibility(darkClearNight)).toBe(1);
  });

  it('is zero in daylight', () => {
    expect(skyVisibility({ ...darkClearNight, sunAltitude: 30 })).toBe(0);
  });

  it('is zero under a fully covered sky', () => {
    expect(skyVisibility({ ...darkClearNight, cloudOpacity: 1 })).toBe(0);
  });

  it('loses 40 percent to a full Moon at the zenith', () => {
    expect(skyVisibility({ ...darkClearNight, moonAltitude: 90, moonIlluminatedFraction: 1 })).toBeCloseTo(0.6, 10);
  });

  it('never goes below zero when the sky is brighter than the limit', () => {
    expect(
      skyVisibility({
        ...darkClearNight,
        sunAltitude: -6,
        lightPollutionRatio: 1000,
        moonAltitude: 90,
        moonIlluminatedFraction: 1,
      }),
    ).toBe(0);
  });
});
