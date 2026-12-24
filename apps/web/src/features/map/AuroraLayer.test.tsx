import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json } from '../../test/stub-api.ts';
import { auroraOvalPath } from '../space/aurora-oval.ts';
import { auroraReadingBody, northPeakLine } from '../space/aurora-test-readings.ts';
import { spaceReadingBody } from '../space/space-test-readings.ts';
import { auroraImageUrl } from './aurora-image-url.ts';
import { mapPath, stubMapApi, stubMapBrowser } from './map-test-doubles.ts';

vi.mock('./aurora-image-url.ts');

const auroraAtPlace = { forecastTime: '2026-01-15T22:00:00.000Z', probabilityPercent: 12.5 };
const auroraImages = () => document.querySelectorAll('.leaflet-image-layer');

beforeEach(() => {
  stubMapBrowser();
  stubMapApi({
    [auroraOvalPath]: json(200, auroraReadingBody()),
    '/api/space-weather/aurora/probability?latitude=65&longitude=20': json(200, spaceReadingBody(auroraAtPlace)),
  });
  vi.mocked(auroraImageUrl).mockReturnValue('data:image/png;base64,AAAA');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('draws the aurora with its credit and text legend, then removes them', async () => {
  renderRoute(mapPath);
  fireEvent.click(await screen.findByRole('checkbox', { name: 'Aurora' }));
  expect(await screen.findByText(northPeakLine)).toBeTruthy();
  await vi.waitFor(() => expect(auroraImages()).toHaveLength(3));
  expect(screen.getByRole('link', { name: 'NOAA Space Weather Prediction Center' })).toBeTruthy();

  fireEvent.click(screen.getByRole('checkbox', { name: 'Aurora' }));
  expect(screen.queryByText(northPeakLine)).toBeNull();
  expect(auroraImages()).toHaveLength(0);
});

test('gives the aurora chance of the place as text', async () => {
  renderRoute(mapPath);
  expect(await screen.findByText(/^12\.5 % chance of an aurora overhead/)).toBeTruthy();
});
