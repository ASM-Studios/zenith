import { describe, expect, it } from 'vitest';
import { jobs } from './registry.ts';

describe('job registry', () => {
  it('gives every job a unique name and a positive interval', () => {
    const names = jobs.map((job) => job.name);
    expect(new Set(names).size).toBe(names.length);
    for (const job of jobs) {
      expect(job.everyMs).toBeGreaterThan(0);
    }
  });

  it('registers the heartbeat job', () => {
    expect(jobs.map((job) => job.name)).toContain('heartbeat');
  });

  it('registers the space weather refresh jobs', () => {
    expect(jobs.map((job) => job.name)).toEqual(
      expect.arrayContaining([
        'space-weather-kp',
        'space-weather-solarWind',
        'space-weather-flares',
        'space-weather-auroraGrid',
        'space-weather-hemisphericPower',
      ]),
    );
  });
});
