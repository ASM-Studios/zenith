import { CLOUDS } from '@zenith/core';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { findTilesFrom, mapPath, stubMapApi, stubMapBrowser } from './map-test-doubles.ts';

const capabilities = () => new Response('<Dimension name="time" default="2026-01-15T21:40:00Z">x</Dimension>');

const cloudToggle = () => screen.findByRole<HTMLInputElement>('checkbox', { name: 'Clouds' });

beforeEach(stubMapBrowser);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('asks nothing of the cloud source until the layer is turned on', async () => {
  const fetch = stubMapApi({ [CLOUDS.capabilitiesUrl]: capabilities });
  renderRoute(mapPath);
  expect((await cloudToggle()).checked).toBe(false);
  await findTilesFrom('tile.openstreetmap.org');
  expect(fetch.mock.calls.some(([url]) => url === CLOUDS.capabilitiesUrl)).toBe(false);
});

test('shows the image of the time it announces, with its credit, even when the radar fails', async () => {
  stubMapApi({ [CLOUDS.capabilitiesUrl]: capabilities });
  renderRoute(mapPath);
  fireEvent.click(await cloudToggle());

  expect(await screen.findByText(/^Satellite image from Thu/)).toBeTruthy();
  const [tile] = await findTilesFrom(CLOUDS.wmsUrl);
  expect(tile?.src).toContain('time=2026-01-15T21%3A40%3A00Z');
  expect(screen.getByRole('link', { name: 'Contains modified EUMETSAT Meteosat data 2026' })).toBeTruthy();
});
