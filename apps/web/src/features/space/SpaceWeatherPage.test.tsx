import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, type Reply, stubApi } from '../../test/stub-api.ts';
import { formatTime } from '../weather/weather-format.ts';
import { auroraOvalPath } from './aurora-oval.ts';
import { auroraForecastTime, auroraReadingBody, northPeakLine } from './aurora-test-readings.ts';
import { fakeRenderer, stubColorScheme, stubResizeObserver } from './globe-test-doubles.ts';
import { flaresPath, hemisphericPowerPath, kpPath, solarWindPath } from './space-feeds.ts';
import {
  flaresSample,
  hemisphericPowerSample,
  kpSample,
  solarWindSample,
  spaceReadingBody,
} from './space-test-readings.ts';
import { createWebGlRenderer } from './webgl-renderer.ts';
import { supportsWebGl } from './webgl-support.ts';

vi.mock('./webgl-support.ts');
vi.mock('./webgl-renderer.ts');

function stubOval(reply: Reply) {
  stubApi({
    '/api/auth/get-session': json(200, null),
    [auroraOvalPath]: reply,
    [kpPath]: json(200, spaceReadingBody(kpSample)),
    [solarWindPath]: json(200, spaceReadingBody(solarWindSample)),
    [flaresPath]: json(200, spaceReadingBody(flaresSample)),
    [hemisphericPowerPath]: json(200, spaceReadingBody(hemisphericPowerSample)),
  });
}

beforeEach(() => {
  stubOval(json(200, auroraReadingBody()));
  vi.mocked(supportsWebGl).mockReturnValue(false);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('space weather page', () => {
  test('opens on the space weather title, the WebGL fallback and its nav link', async () => {
    renderRoute('/en/space-weather');

    expect(await screen.findByRole('heading', { level: 1, name: 'Space weather' })).toBeTruthy();
    expect(screen.getByText('This browser cannot draw the 3D globe because WebGL is not available.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Space weather' }).getAttribute('href')).toBe('/en/space-weather');
  });

  test('credits Natural Earth for the land outlines of the globe', async () => {
    renderRoute('/en/space-weather');

    expect(await screen.findByText('Land outlines: made with Natural Earth.')).toBeTruthy();
  });

  test('names the globe after the aurora forecast time and lists the peaks once the oval arrives', async () => {
    stubResizeObserver();
    stubColorScheme();
    vi.mocked(supportsWebGl).mockReturnValue(true);
    vi.mocked(createWebGlRenderer).mockImplementation(fakeRenderer);

    renderRoute('/en/space-weather');

    const name = `Earth globe with the aurora forecast for ${formatTime(auroraForecastTime, 'en')}`;
    expect(await screen.findByRole('group', { name })).toBeTruthy();
    expect(screen.getByText(northPeakLine)).toBeTruthy();
  });

  test('alerts that the aurora forecast is unavailable when the API has no data', async () => {
    stubOval(json(503, { error: 'unavailable' }));

    renderRoute('/en/space-weather');

    expect((await screen.findByRole('alert')).textContent).toBe(
      'This data is unavailable right now and no saved copy exists.',
    );
  });
});
