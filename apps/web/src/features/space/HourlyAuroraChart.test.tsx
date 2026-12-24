import { cleanup, configure, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, stubApi, type Reply } from '../../test/stub-api.ts';
import { auroraOvalPath } from './aurora-oval.ts';
import { auroraReadingBody } from './aurora-test-readings.ts';
import { indicatorPath } from './indicator-feed.ts';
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

const paris = { latitude: 48.85, longitude: 2.35 };
const hours = [
  { time: '2026-12-08T20:00:00.000Z', visibilityPercent: 0, auroraScore: null },
  { time: '2026-12-08T23:00:00.000Z', visibilityPercent: 72.5, auroraScore: 31 },
  { time: '2026-12-09T02:00:00.000Z', visibilityPercent: null, auroraScore: null },
];

const spaceProvider = {
  id: 'swpc',
  attribution: {
    name: 'NOAA Space Weather Prediction Center',
    url: 'https://www.swpc.noaa.gov',
    licence: 'Public domain',
    licenceUrl: 'https://www.weather.gov/disclaimer',
  },
};
const indicatorBody = (data: typeof hours) => ({ ...spaceReadingBody(data), spaceProvider });

function stubFeeds(indicator: Reply) {
  stubApi({
    '/api/auth/get-session': json(200, null),
    [auroraOvalPath]: json(200, auroraReadingBody()),
    [kpPath]: json(200, spaceReadingBody(kpSample)),
    [solarWindPath]: json(200, spaceReadingBody(solarWindSample)),
    [flaresPath]: json(200, spaceReadingBody(flaresSample)),
    [hemisphericPowerPath]: json(200, spaceReadingBody(hemisphericPowerSample)),
    [indicatorPath(paris)]: indicator,
  });
}

const parisRoute = (language = 'en') =>
  renderRoute(`/${language}/space-weather?lat=${paris.latitude}&lon=${paris.longitude}`);

beforeEach(() => {
  vi.mocked(supportsWebGl).mockReturnValue(false);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('hourly aurora chart', () => {
  test('names the best hour and draws the chart with that summary as its name', async () => {
    stubFeeds(json(200, indicatorBody(hours)));

    parisRoute();

    const chart = await screen.findByRole('img', { name: /Best sky: .*72\.5 % of the sky usable\./ });
    expect(chart.querySelectorAll('.hourly-chart__visibility')).toHaveLength(3);
    expect(chart.querySelectorAll('.hourly-chart__aurora')).toHaveLength(1);
  });

  test('credits the aurora provider and the light pollution data under the chart', async () => {
    stubFeeds(json(200, indicatorBody(hours)));

    parisRoute();

    const chart = await screen.findByRole('img', { name: /Best sky/ });
    const container = chart.closest('section');
    if (container === null) throw new Error('The chart is not in a section');
    const section = within(container);
    expect(section.getByRole('link', { name: spaceProvider.attribution.name })).toBeTruthy();
    expect(section.getByText(/Light pollution: Earth Observation Group/)).toBeTruthy();
  });

  test('lists every hour with both values in a table, saying no data when unknown', async () => {
    stubFeeds(json(200, indicatorBody(hours)));

    parisRoute();

    expect(await screen.findAllByRole('row', { hidden: true })).toHaveLength(4);
    expect(screen.getByRole('row', { hidden: true, name: /72\.5 % 31 %/ })).toBeTruthy();
    expect(screen.getByRole('row', { hidden: true, name: /No data No data/ })).toBeTruthy();
  });

  test('says there is no usable dark sky when every hour is dark', async () => {
    const dark = hours.map((hour) => ({ ...hour, visibilityPercent: 0 }));
    stubFeeds(json(200, indicatorBody(dark)));

    parisRoute();

    expect(await screen.findByText('No usable dark sky in the next 48 hours.')).toBeTruthy();
  });

  test('alerts when the indicator is unavailable and keeps the other panels', async () => {
    stubFeeds(json(503, { error: 'no_data' }));

    parisRoute();

    expect((await screen.findAllByRole('alert')).length).toBe(1);
    expect(await screen.findByText('512 km/s')).toBeTruthy();
  });

  test('asks for a location when none is chosen', async () => {
    stubFeeds(json(200, indicatorBody(hours)));

    renderRoute('/en/space-weather');

    expect(await screen.findByText('Choose a place to see its hourly aurora chances.')).toBeTruthy();
  });

  test('reads in French', async () => {
    stubFeeds(json(200, indicatorBody(hours)));

    parisRoute('fr');

    expect(await screen.findByRole('img', { name: /Meilleur ciel/ })).toBeTruthy();
  });
});
