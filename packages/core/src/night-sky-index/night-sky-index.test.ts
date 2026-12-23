import { describe, expect, it } from 'vitest';
import { nightSkyIndex, type NightSkyIndexInput } from './night-sky-index.ts';

const darkClearNight: NightSkyIndexInput = {
  cloudOpacity: 0,
  sunAltitude: -40,
  moonAltitude: -20,
  moonPhaseAngle: 0,
  lightPollutionRatio: 0,
};

describe('nightSkyIndex', () => {
  it('is one hundred on a dark clear night', () => {
    expect(nightSkyIndex(darkClearNight)).toBe(100);
  });

  it.each([
    { sunAltitude: -18, expected: 100 },
    { sunAltitude: -12, expected: 88.9 },
    { sunAltitude: -6, expected: 55.6 },
    { sunAltitude: -3, expected: 30.6 },
    { sunAltitude: 0, expected: 0 },
    { sunAltitude: 30, expected: 0 },
  ])('is $expected with the Sun at $sunAltitude degrees', ({ sunAltitude, expected }) => {
    expect(nightSkyIndex({ ...darkClearNight, sunAltitude })).toBe(expected);
  });

  it('keeps 54 percent under a full Moon at the zenith', () => {
    expect(nightSkyIndex({ ...darkClearNight, moonAltitude: 90 })).toBe(54);
  });

  it('is zero under an overcast sky', () => {
    expect(nightSkyIndex({ ...darkClearNight, cloudOpacity: 1 })).toBe(0);
  });

  it('is halved when the artificial sky equals the natural one', () => {
    expect(nightSkyIndex({ ...darkClearNight, lightPollutionRatio: 1 })).toBe(50);
  });

  it('is zero under a full Moon over a city, brighter than the natural reference', () => {
    expect(nightSkyIndex({ ...darkClearNight, moonAltitude: 90, lightPollutionRatio: 2 })).toBe(0);
  });

  it('combines clouds, twilight, Moon and city light', () => {
    expect(
      nightSkyIndex({
        cloudOpacity: 0.32,
        sunAltitude: -15,
        moonAltitude: 45,
        moonPhaseAngle: 60,
        lightPollutionRatio: 0.25,
      }),
    ).toBe(50.8);
  });
});
