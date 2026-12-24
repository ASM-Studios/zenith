import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { findTilesFrom, mapPath, settleTiles, stubMapApi, stubMapBrowser } from './map-test-doubles.ts';

const OSM = 'tile.openstreetmap.org';
const BASE_FAILED = /^The background map cannot be loaded/;

beforeEach(() => {
  stubMapBrowser();
  stubMapApi();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('opens around the chosen place, with the OpenStreetMap credit linked to its copyright page', async () => {
  renderRoute(mapPath);
  expect(await screen.findByRole('heading', { level: 1, name: 'Weather map around Luleå' })).toBeTruthy();
  expect(await findTilesFrom(OSM)).not.toEqual([]);
  const credit = screen.getByRole('link', { name: '© OpenStreetMap contributors' });
  expect(credit.getAttribute('href')).toBe('https://www.openstreetmap.org/copyright');
});

test('names a place without a name by its coordinates', async () => {
  renderRoute('/en/map?lat=65&lon=20');
  expect(await screen.findByRole('heading', { level: 1, name: /^Weather map around .*65.*20/ })).toBeTruthy();
});

test('works without a place and offers to choose one', async () => {
  renderRoute('/en/map');
  expect(await screen.findByRole('heading', { level: 1, name: 'Weather map' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Go to locations' })).toBeTruthy();
  expect(await findTilesFrom(OSM)).not.toEqual([]);
});

test('says nothing about a background map that loads', async () => {
  renderRoute(mapPath);
  await findTilesFrom(OSM);
  settleTiles(OSM, 'load');
  expect(screen.queryByText(BASE_FAILED)).toBeNull();
});

test('announces a background map that cannot load', async () => {
  renderRoute(mapPath);
  await findTilesFrom(OSM);
  settleTiles(OSM, 'error');
  expect(await screen.findByText(BASE_FAILED)).toBeTruthy();
});

test('removes the map when the page closes', async () => {
  renderRoute(mapPath);
  await findTilesFrom(OSM);
  cleanup();
  expect(document.querySelector('.leaflet-container')).toBeNull();
});
