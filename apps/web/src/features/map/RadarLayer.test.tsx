import { RADAR } from '@zenith/core';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json } from '../../test/stub-api.ts';
import { findTilesFrom, mapPath, settleTiles, stubMapApi, stubMapBrowser, tilesFrom } from './map-test-doubles.ts';
import { FEED_REFRESH_MS } from './useLayerFeed.ts';
import { FRAME_MS } from './usePlayback.ts';

const START = Date.UTC(2026, 0, 15, 21) / 1000;
const LAYER_FAILED = 'This layer cannot be loaded right now. The rest of the page keeps working.';

const framesBody = {
  host: RADAR.tileHost,
  radar: { past: [0, 1, 2, 3, 4].map((step) => ({ time: START + step * 600, path: `/v2/radar/f${step}` })) },
};

const radarToggle = () => screen.getByRole<HTMLInputElement>('checkbox', { name: 'Rain radar' });
const slider = () => screen.getByRole<HTMLInputElement>('slider', { name: 'Radar time' });

const framesCalls = (fetch: ReturnType<typeof stubMapApi>) =>
  fetch.mock.calls.filter(([url]) => url === RADAR.framesUrl).length;

const stubRadar = () => stubMapApi({ [RADAR.framesUrl]: json(200, framesBody) });

async function openMap() {
  const fetch = stubRadar();
  renderRoute(mapPath);
  await screen.findByRole('slider', { name: 'Radar time' });
  await findTilesFrom(RADAR.tileHost);
  return fetch;
}

function advance(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

async function answersOf(fetch: ReturnType<typeof stubMapApi>) {
  await act(async () => {
    await Promise.allSettled(fetch.mock.results.map((result) => result.value));
  });
}

function setDocumentHidden(hidden: boolean): void {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
  fireEvent(document, new Event('visibilitychange'));
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'], shouldAdvanceTime: true });
  stubMapBrowser();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('radar layer', () => {
  test('is on when the page opens, with its credit, and both leave when it is turned off', async () => {
    await openMap();
    expect(radarToggle().checked).toBe(true);
    expect(screen.getByRole('link', { name: 'Weather data by RainViewer' })).toBeTruthy();

    fireEvent.click(radarToggle());
    expect(screen.queryByRole('link', { name: 'Weather data by RainViewer' })).toBeNull();
    expect(screen.queryByRole('slider')).toBeNull();
    expect(tilesFrom(RADAR.tileHost)).toEqual([]);
    expect(screen.getByRole('link', { name: '© OpenStreetMap contributors' })).toBeTruthy();
  });

  test('asks for its images again after ten minutes, but not while the tab is hidden', async () => {
    const fetch = await openMap();
    expect(framesCalls(fetch)).toBe(1);
    advance(FEED_REFRESH_MS);
    expect(framesCalls(fetch)).toBe(2);

    setDocumentHidden(true);
    advance(FEED_REFRESH_MS * 2);
    expect(framesCalls(fetch)).toBe(2);
  });

  test('keeps the tiles on the map when a refresh lists the same images', async () => {
    const fetch = await openMap();
    settleTiles(RADAR.tileHost, 'load');
    const before = tilesFrom(RADAR.tileHost);
    advance(FEED_REFRESH_MS);
    expect(framesCalls(fetch)).toBe(2);
    await answersOf(fetch);
    await act(async () => Promise.resolve());
    expect(tilesFrom(RADAR.tileHost)).toHaveLength(before.length);
    expect(tilesFrom(RADAR.tileHost).every((tile, index) => tile === before[index])).toBe(true);
  });

  test('ignores an answer that arrives after it was turned off', async () => {
    const fetch = stubMapApi({ [RADAR.framesUrl]: json(503, {}) });
    renderRoute(mapPath);
    await vi.waitFor(() => expect(framesCalls(fetch)).toBe(1));
    fireEvent.click(radarToggle());
    await answersOf(fetch);
    expect(screen.queryByText(LAYER_FAILED)).toBeNull();
  });

  test('announces a missing image list and leaves the background map working', async () => {
    stubMapApi({ [RADAR.framesUrl]: json(503, {}) });
    renderRoute(mapPath);
    expect(await screen.findByText(LAYER_FAILED)).toBeTruthy();
    expect(await findTilesFrom('tile.openstreetmap.org')).not.toEqual([]);
  });

  test('announces tiles that all fail, until it is turned off', async () => {
    await openMap();
    settleTiles(RADAR.tileHost, 'error');
    expect(await screen.findByText(LAYER_FAILED)).toBeTruthy();

    fireEvent.click(radarToggle());
    fireEvent.click(radarToggle());
    expect(screen.queryByText(LAYER_FAILED)).toBeNull();
  });

  test('stays without a message when only the background map fails', async () => {
    await openMap();
    settleTiles('tile.openstreetmap.org', 'error');
    expect(await screen.findByText(/^The background map cannot be loaded/)).toBeTruthy();
    expect(screen.queryByText(LAYER_FAILED)).toBeNull();
  });
});

describe('radar playback', () => {
  test('does not start by itself and shows the latest image', async () => {
    await openMap();
    settleTiles(RADAR.tileHost, 'load');
    advance(FRAME_MS * 3);
    expect(slider().value).toBe('2');
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
  });

  test('plays in a loop, waiting for the tiles of each image, until paused', async () => {
    await openMap();
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    advance(FRAME_MS * 2);
    expect(slider().value).toBe('2');

    settleTiles(RADAR.tileHost, 'load');
    advance(FRAME_MS);
    expect(slider().value).toBe('0');
    settleTiles('/f0/', 'load');
    advance(FRAME_MS);
    expect(slider().value).toBe('1');
    expect(tilesFrom('/f4/')).toEqual([]);

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    settleTiles('/f2/', 'load');
    advance(FRAME_MS * 3);
    expect(slider().value).toBe('1');
  });

  test('stops while the tab is hidden', async () => {
    await openMap();
    settleTiles(RADAR.tileHost, 'load');
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    setDocumentHidden(true);
    advance(FRAME_MS * 3);
    expect(slider().value).toBe('2');

    setDocumentHidden(false);
    advance(FRAME_MS);
    expect(slider().value).toBe('0');
  });

  test('the slider pauses, picks an image and reads its time', async () => {
    await openMap();
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    fireEvent.change(slider(), { target: { value: '1' } });
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
    expect(slider().getAttribute('aria-valuetext')).toMatch(/20/);
    expect(await findTilesFrom('/f2/')).not.toEqual([]);
  });

  test('moving the map pauses, to stay under the request limit of the source', async () => {
    await openMap();
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
  });

  test('leaves no timer behind when the page closes', async () => {
    await openMap();
    settleTiles(RADAR.tileHost, 'load');
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    cleanup();
    advance(FRAME_MS * 3);
    expect(document.querySelector('.leaflet-container')).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });
});
