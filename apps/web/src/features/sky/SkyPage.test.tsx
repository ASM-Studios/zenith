import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, stubApi } from '../../test/stub-api.ts';
import { formatDateTime } from '../ephemeris/ephemeris-format.ts';
import { writeStoredFavorites } from '../locations/favorites-storage.ts';

const paris = { latitude: 48.85, longitude: 2.35 };
const evening = new Date('2026-03-20T20:00:00Z');
const hourLater = new Date(evening.getTime() + 3_600_000);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(evening);
  stubApi({ '/api/auth/get-session': json(200, null) });
  writeStoredFavorites([{ id: 'f1', name: 'Paris', ...paris }]);
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const timeInput = () => screen.getByLabelText<HTMLInputElement>('Date and time (Europe/Paris)');
const mapDescription = () => document.querySelector('.sky-map desc')?.textContent ?? '';

describe('sky page', () => {
  test('shows a map image with an accessible name for the first favorite', async () => {
    renderRoute('/en/sky');

    expect(await screen.findByRole('heading', { level: 1, name: 'Sky over Paris' })).toBeTruthy();
    expect(screen.getByRole('img', { name: /Sky map/ })).toBeTruthy();
  });

  test('gives a text legend of the map', async () => {
    renderRoute('/en/sky');

    expect(await screen.findByRole('region', { name: 'Legend' })).toBeTruthy();
    expect(screen.getByText(/stars down to magnitude 5/)).toBeTruthy();
  });

  test('moves the input and the map one hour later', async () => {
    renderRoute('/en/sky');
    await screen.findByRole('heading', { level: 1, name: 'Sky over Paris' });

    fireEvent.click(screen.getByRole('button', { name: '1 hour later' }));

    expect(timeInput().value).toBe('2026-03-20T22:00');
    expect(mapDescription()).toContain(formatDateTime(hourLater, 'en', 'Europe/Paris'));
  });

  test('returns to the current time with Now', async () => {
    renderRoute('/en/sky');
    await screen.findByRole('heading', { level: 1, name: 'Sky over Paris' });
    fireEvent.click(screen.getByRole('button', { name: '1 hour later' }));

    fireEvent.click(screen.getByRole('button', { name: 'Now' }));

    expect(timeInput().value).toBe('2026-03-20T21:00');
    expect(mapDescription()).toContain(formatDateTime(evening, 'en', 'Europe/Paris'));
  });

  test('switches the sky to another favorite place', async () => {
    writeStoredFavorites([
      { id: 'f1', name: 'Paris', ...paris },
      { id: 'f2', name: 'Lyon', latitude: 45.76, longitude: 4.84 },
    ]);
    renderRoute('/en/sky');
    await screen.findByRole('heading', { level: 1, name: 'Sky over Paris' });

    fireEvent.change(screen.getByLabelText('Place'), { target: { value: 'f2' } });

    expect(await screen.findByRole('heading', { level: 1, name: 'Sky over Lyon' })).toBeTruthy();
  });

  test('names an unnamed place by its coordinates', async () => {
    renderRoute('/en/sky?lat=48.85&lon=2.35');

    expect(await screen.findByRole('heading', { level: 1, name: 'Sky over 48.85, 2.35' })).toBeTruthy();
  });

  test('asks for a place when there is no favorite and no coordinates', async () => {
    localStorage.clear();
    renderRoute('/en/sky');

    expect(await screen.findByText('Choose a place to see its sky.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Go to locations' }).getAttribute('href')).toBe('/en/locations');
  });
});
