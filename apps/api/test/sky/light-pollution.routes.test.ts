import { afterAll, describe, expect, it } from 'vitest';
import { readLightPollutionGrid } from '../../src/modules/sky/light-pollution.grid.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';

const app = buildTestApp({ lightPollutionGrid: readLightPollutionGrid() });
const ratioAt = (query: string) => app.inject({ method: 'GET', url: `/api/sky/light-pollution?${query}` });

afterAll(() => app.close());

describe('light pollution route', () => {
  it('finds a bright sky over Paris in the committed grid, with the source notice', async () => {
    const response = await ratioAt('latitude=48.8566&longitude=2.3522');

    expect(response.statusCode).toBe(200);
    expect(response.json().allSkyRatio).toBeGreaterThan(30);
    expect(response.json().attribution).toContain('Earth Observation Group');
  });

  it('finds a dark sky over the Namib desert', async () => {
    const response = await ratioAt('latitude=-25&longitude=16');

    expect(response.json().allSkyRatio).toBeLessThan(0.05);
  });

  it('answers no data in the open ocean', async () => {
    const response = await ratioAt('latitude=35&longitude=-40');

    expect(response.statusCode).toBe(404);
    expect(response.json().error).toBe('no_data');
  });

  it('names the field of an invalid position', async () => {
    const response = await ratioAt('latitude=91&longitude=2');

    expect(response.statusCode).toBe(400);
    expect(response.json().message).toMatch(/^latitude: /);
  });
});
