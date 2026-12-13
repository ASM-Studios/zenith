import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  flaresContent,
  hemisphericPowerContent,
  kpContent,
  panelAccessibilityLabel,
  solarWindContent,
} from './space-content.ts';

const flare = (beginTime: string, classification: string) => ({
  beginTime,
  peakTime: null,
  endTime: null,
  classification,
});

describe('kpContent', () => {
  it('names the storm level of the current Kp and lists the forecast', () => {
    const { lines } = kpContent({
      current: { time: '2026-12-08T09:00:00.000Z', kp: 5.33 },
      forecast: [{ time: '2026-12-08T12:00:00.000Z', kp: 4.33, status: 'predicted' }],
    });

    expect(lines[0]).toBe('Kp 5.3: minor storm (G1)');
    expect(lines[1]).toMatch(/: Kp 4\.3 \(predicted\)$/);
  });

  it('keeps only the next eight forecast entries', () => {
    const forecast = Array.from({ length: 12 }, (_, index) => ({
      time: `2026-12-08T${String(index).padStart(2, '0')}:00:00.000Z`,
      kp: 2,
      status: 'predicted' as const,
    }));

    expect(kpContent({ current: { time: forecast[0]?.time ?? '', kp: 2 }, forecast }).lines).toHaveLength(9);
  });
});

describe('solarWindContent', () => {
  const wind = {
    time: '2026-12-08T10:00:00.000Z',
    speedKmPerSecond: 512.4,
    densityPerCubicCentimeter: 6.25,
    bzNanotesla: -7.5,
  };

  it('writes speed, density and Bz with their units', () => {
    expect(solarWindContent(wind).lines.slice(1)).toEqual([
      'Speed: 512 km/s',
      'Density: 6.3 per cm³',
      'Magnetic field Bz: -7.5 nT',
    ]);
  });

  it('says no data for a missing measurement', () => {
    const empty = { ...wind, speedKmPerSecond: null, densityPerCubicCentimeter: null, bzNanotesla: null };

    expect(solarWindContent(empty).lines.slice(1)).toEqual([
      'Speed: No data',
      'Density: No data',
      'Magnetic field Bz: No data',
    ]);
  });
});

describe('flaresContent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists the latest flare first and at most five', () => {
    const flares = Array.from({ length: 7 }, (_, day) => flare(`2026-12-0${day + 1}T08:00:00.000Z`, `C${day}.0`));

    const { lines } = flaresContent(flares);

    expect(lines).toHaveLength(5);
    expect(lines[0]).toMatch(/^Class C6\.0, began /);
  });

  it('lists the latest flare first on an engine without toSorted, such as Hermes', () => {
    vi.spyOn(Array.prototype, 'toSorted').mockImplementation(() => {
      throw new TypeError('toSorted is not a function');
    });

    const { lines } = flaresContent([
      flare('2026-12-01T08:00:00.000Z', 'C1.0'),
      flare('2026-12-02T08:00:00.000Z', 'M2.0'),
    ]);

    expect(lines[0]).toMatch(/^Class M2\.0, began /);
  });

  it('says so when no flare was reported', () => {
    expect(flaresContent([]).lines).toEqual(['No flare reported recently.']);
  });
});

describe('hemisphericPowerContent', () => {
  it('gives the power of both hemispheres in gigawatts', () => {
    const { lines } = hemisphericPowerContent({
      observationTime: '2026-12-08T10:00:00.000Z',
      forecastTime: '2026-12-08T10:45:00.000Z',
      northGigawatts: 42.5,
      southGigawatts: 38,
    });

    expect(lines.slice(1)).toEqual(['Northern hemisphere: 42.5 GW', 'Southern hemisphere: 38 GW']);
  });
});

describe('panelAccessibilityLabel', () => {
  it('reads the title, the lines separated by semicolons and the legend', () => {
    const content = { lines: ['Speed: 512 km/s', 'Density: 6.3 per cm³'], legend: 'A fast wind opens the way.' };

    expect(panelAccessibilityLabel('Solar wind', content)).toBe(
      'Solar wind: Speed: 512 km/s; Density: 6.3 per cm³. A fast wind opens the way.',
    );
  });

  it('does not double the final period of a line', () => {
    const content = { lines: ['No flare reported recently.'], legend: 'Classes run A to X.' };

    expect(panelAccessibilityLabel('Solar flares', content)).toBe(
      'Solar flares: No flare reported recently. Classes run A to X.',
    );
  });
});
