import { describe, expect, it } from 'vitest';
import { auroraIndex, type AuroraIndexInput } from './aurora-index.ts';

const darkClearNight: AuroraIndexInput = {
  probabilityPercent: 80,
  cloudOpacity: 0,
  sunAltitude: -40,
  moonAltitude: -20,
  moonIlluminatedFraction: 0.5,
  lightPollutionRatio: 0,
};

describe('auroraIndex', () => {
  it('equals the aurora probability on a dark clear night', () => {
    expect(auroraIndex(darkClearNight)).toBe(80);
  });

  it('is zero in daylight', () => {
    expect(auroraIndex({ ...darkClearNight, sunAltitude: 30 })).toBe(0);
  });

  it('is zero under a fully covered sky', () => {
    expect(auroraIndex({ ...darkClearNight, cloudOpacity: 1 })).toBe(0);
  });

  it('is zero when no aurora is predicted', () => {
    expect(auroraIndex({ ...darkClearNight, probabilityPercent: 0 })).toBe(0);
  });

  it('halves under half cloud cover', () => {
    expect(auroraIndex({ ...darkClearNight, cloudOpacity: 0.5 })).toBe(40);
  });

  it('loses 40 percent of its visibility to a full Moon at the zenith', () => {
    expect(
      auroraIndex({ ...darkClearNight, moonAltitude: 90, moonIlluminatedFraction: 1, probabilityPercent: 100 }),
    ).toBe(60);
  });

  it('keeps half the visibility in a very bright city', () => {
    const score = auroraIndex({ ...darkClearNight, lightPollutionRatio: 1_000_000, probabilityPercent: 100 });
    expect(score).toBeCloseTo(50, 0);
  });

  it('stays at zero when the sky is brighter than the aurora can beat', () => {
    expect(
      auroraIndex({
        ...darkClearNight,
        sunAltitude: -6,
        moonAltitude: 90,
        moonIlluminatedFraction: 1,
        lightPollutionRatio: 1000,
      }),
    ).toBe(0);
  });

  it('never exceeds 100', () => {
    expect(auroraIndex({ ...darkClearNight, probabilityPercent: 250 })).toBe(100);
  });

  it('rounds to one decimal', () => {
    expect(auroraIndex({ ...darkClearNight, probabilityPercent: 33.333, cloudOpacity: 0.1 })).toBe(30);
  });
});
