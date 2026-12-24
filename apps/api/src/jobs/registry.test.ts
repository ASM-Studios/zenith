import { describe, expect, it } from 'vitest';
import { createSpaceWeatherSource } from '../modules/space/source.ts';
import { createJobs } from './registry.ts';

const spaceWeatherSource = createSpaceWeatherSource();
const jobs = createJobs({ spaceWeatherSource });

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

describe('createJobs', () => {
  it('adds the notification job once the API URL and token are set', () => {
    const names = createJobs({ spaceWeatherSource, apiUrl: 'http://api:3000', token: 't'.repeat(32) }).map(
      (job) => job.name,
    );

    expect(names).toContain('notification-rules');
  });

  it('leaves the notification job out without a token', () => {
    const names = createJobs({ spaceWeatherSource, apiUrl: 'http://api:3000' }).map((job) => job.name);

    expect(names).not.toContain('notification-rules');
  });
});
