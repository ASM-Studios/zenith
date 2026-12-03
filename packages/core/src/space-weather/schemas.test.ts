import { describe, expect, it } from 'vitest';
import { stubAuroraGrid, stubHemisphericPower, stubKp, stubSolarFlare, stubSolarWind } from '../testing/index.ts';
import { AuroraGridSchema } from './aurora-grid.ts';
import { SolarFlareSchema } from './flare.ts';
import { HemisphericPowerSchema } from './hemispheric-power.ts';
import { KpSchema } from './kp.ts';
import { SolarWindSchema } from './solar-wind.ts';

describe('KpSchema', () => {
  it('rejects a Kp above 9', () => {
    expect(KpSchema.safeParse({ ...stubKp, current: { ...stubKp.current, kp: 9.33 } }).success).toBe(false);
  });
});

describe('SolarWindSchema', () => {
  it('accepts a southward magnetic field', () => {
    expect(SolarWindSchema.safeParse({ ...stubSolarWind, bzNanotesla: -12 }).success).toBe(true);
  });

  it('accepts null for a measure missing from the source', () => {
    expect(SolarWindSchema.safeParse({ ...stubSolarWind, densityPerCubicCentimeter: null }).success).toBe(true);
  });

  it('rejects a negative speed', () => {
    expect(SolarWindSchema.safeParse({ ...stubSolarWind, speedKmPerSecond: -1 }).success).toBe(false);
  });
});

describe('SolarFlareSchema', () => {
  it('accepts a flare still in progress', () => {
    expect(SolarFlareSchema.safeParse({ ...stubSolarFlare, peakTime: null, endTime: null }).success).toBe(true);
  });

  it('rejects an unknown flare class', () => {
    expect(SolarFlareSchema.safeParse({ ...stubSolarFlare, classification: 'Z1.0' }).success).toBe(false);
  });

  it('rejects a peak before the beginning', () => {
    expect(SolarFlareSchema.safeParse({ ...stubSolarFlare, peakTime: '2025-01-01T00:00:00Z' }).success).toBe(false);
  });

  it('rejects an end before the peak', () => {
    expect(SolarFlareSchema.safeParse({ ...stubSolarFlare, endTime: stubSolarFlare.beginTime }).success).toBe(false);
  });

  it('rejects an end before the beginning when the peak is unknown', () => {
    expect(
      SolarFlareSchema.safeParse({ ...stubSolarFlare, peakTime: null, endTime: '2025-01-01T00:00:00Z' }).success,
    ).toBe(false);
  });
});

describe('AuroraGridSchema', () => {
  it('rejects a probability above 100 percent', () => {
    const points = [{ latitude: 65, longitude: 20, probabilityPercent: 101 }];

    expect(AuroraGridSchema.safeParse({ ...stubAuroraGrid, points }).success).toBe(false);
  });

  it('rejects a longitude left in the 0 to 360 range', () => {
    const points = [{ latitude: 65, longitude: 340, probabilityPercent: 10 }];

    expect(AuroraGridSchema.safeParse({ ...stubAuroraGrid, points }).success).toBe(false);
  });
});

describe('HemisphericPowerSchema', () => {
  it('rejects a negative power', () => {
    expect(HemisphericPowerSchema.safeParse({ ...stubHemisphericPower, northGigawatts: -1 }).success).toBe(false);
  });
});
