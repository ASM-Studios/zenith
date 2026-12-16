import { cleanup, configure, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, stubApi, type Reply } from '../../test/stub-api.ts';
import { auroraOvalPath } from './aurora-oval.ts';
import { auroraReadingBody } from './aurora-test-readings.ts';
import { flaresPath, hemisphericPowerPath, kpPath, solarWindPath } from './space-feeds.ts';
import {
  flaresSample,
  hemisphericPowerSample,
  kpSample,
  solarWindSample,
  spaceReadingBody,
} from './space-test-readings.ts';
import { supportsWebGl } from './webgl-support.ts';

configure({ asyncUtilTimeout: 5000 });

vi.mock('./webgl-support.ts');
vi.mock('./webgl-renderer.ts');

function stubFeeds(overrides: Record<string, Reply> = {}) {
  stubApi({
    '/api/auth/get-session': json(200, null),
    [auroraOvalPath]: json(200, auroraReadingBody()),
    [kpPath]: json(200, spaceReadingBody(kpSample)),
    [solarWindPath]: json(200, spaceReadingBody(solarWindSample)),
    [flaresPath]: json(200, spaceReadingBody(flaresSample)),
    [hemisphericPowerPath]: json(200, spaceReadingBody(hemisphericPowerSample)),
    ...overrides,
  });
}

beforeEach(() => {
  vi.mocked(supportsWebGl).mockReturnValue(false);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('space weather dashboard', () => {
  test('names the Kp level and lists the forecast with its legend', async () => {
    stubFeeds();

    renderRoute('/en/space-weather');

    expect(await screen.findByText('Kp 5.3: minor storm (G1)')).toBeTruthy();
    expect(screen.getAllByText(/Kp 4\.3 \(predicted\)/)).toHaveLength(1);
    expect(screen.getByText(/Kp runs from 0 to 9/)).toBeTruthy();
  });

  test('shows the solar wind speed, density and Bz with units', async () => {
    stubFeeds();

    renderRoute('/en/space-weather');

    expect(await screen.findByText('512 km/s')).toBeTruthy();
    expect(screen.getByText('6.3 per cm³')).toBeTruthy();
    expect(screen.getByText('-7.5 nT')).toBeTruthy();
  });

  test('says no data for a missing solar wind measurement', async () => {
    stubFeeds({
      [solarWindPath]: json(200, spaceReadingBody({ ...solarWindSample, bzNanotesla: null })),
    });

    renderRoute('/en/space-weather');

    expect(await screen.findByText('No data')).toBeTruthy();
  });

  test('says no data for each missing solar wind value', async () => {
    const empty = { ...solarWindSample, speedKmPerSecond: null, densityPerCubicCentimeter: null, bzNanotesla: null };
    stubFeeds({ [solarWindPath]: json(200, spaceReadingBody(empty)) });

    renderRoute('/en/space-weather');

    expect(await screen.findAllByText('No data')).toHaveLength(3);
  });

  test('lists the latest flare first', async () => {
    stubFeeds();

    renderRoute('/en/space-weather');

    const items = await screen.findAllByText(/^Class [CM]/);
    expect(items.map((item) => item.textContent?.slice(0, 8))).toEqual(['Class M1', 'Class C2']);
  });

  test('says no flare was reported when the list is empty', async () => {
    stubFeeds({ [flaresPath]: json(200, spaceReadingBody([])) });

    renderRoute('/en/space-weather');

    expect(await screen.findByText('No flare reported recently.')).toBeTruthy();
  });

  test('shows the hemispheric power of both hemispheres', async () => {
    stubFeeds();

    renderRoute('/en/space-weather');

    expect(await screen.findByText('42.5 GW')).toBeTruthy();
    expect(screen.getByText('38 GW')).toBeTruthy();
  });

  test('alerts on the panel whose feed is unavailable and keeps the others', async () => {
    stubFeeds({ [kpPath]: json(503, { error: 'no_data' }) });

    renderRoute('/en/space-weather');

    expect((await screen.findAllByRole('alert')).length).toBe(1);
    expect(await screen.findByText('512 km/s')).toBeTruthy();
  });

  test('reads in French', async () => {
    stubFeeds();

    renderRoute('/fr/space-weather');

    expect(await screen.findByText('Kp 5,3 : orage mineur (G1)')).toBeTruthy();
  });
});
