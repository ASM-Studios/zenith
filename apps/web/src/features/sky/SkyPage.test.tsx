import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, stubApi } from '../../test/stub-api.ts';
import { i18nFor } from '../../i18n/i18n.ts';
import { formatClock, formatDateTime } from '@zenith/core';
import { writeStoredFavorites } from '../locations/favorites-storage.ts';
import { constellationName } from './constellation-name.ts';
import { fromLocalInputValue } from './sky-instant.ts';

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
const firstFigure = () => {
  const figure = document.querySelector('.sky-map [data-constellation]');
  if (figure === null) throw new Error('The map draws no constellation');
  return figure;
};
const mapLabel = () => document.querySelector('.sky-map__label');
const drawnFigures = () => document.querySelectorAll('.sky-map__figure');
const mapDescription = () => document.querySelector('.sky-map desc')?.textContent ?? '';

describe('sky page', () => {
  test('shows a map image with an accessible name for the first favorite', async () => {
    renderRoute('/en/sky');

    expect(await screen.findByRole('heading', { level: 1, name: 'Sky over Paris' })).toBeTruthy();
    expect(screen.getByRole('img', { name: /Sky map/ })).toBeTruthy();
  });

  test('credits the star catalog and the modified constellation lines', async () => {
    renderRoute('/en/sky');

    expect(await screen.findByText(/Constellation lines: Dominic Ford \(dcf21\), CC BY 4\.0, modified/)).toBeTruthy();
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

  test('lists the constellations of the night and highlights one on the map', async () => {
    renderRoute('/en/sky');
    await screen.findByRole('region', { name: 'Visible constellations' });

    const orion = screen.getByRole('button', { name: 'Highlight Orion' });
    fireEvent.click(orion);

    expect(orion.getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('.sky-map__label')?.textContent).toBe('Orion');
    fireEvent.click(orion);
    expect(document.querySelector('.sky-map__label')).toBeNull();
  });

  test('moves the time input to the best time of a constellation not on the map', async () => {
    renderRoute('/en/sky');
    await screen.findByRole('region', { name: 'Visible constellations' });
    const before = timeInput().value;
    const [button] = screen.getAllByRole('button', { name: /^Show .+ at / });
    const row = button?.closest('tr') ?? null;
    const bestTimeCell = row?.querySelectorAll('td')[2];
    if (button === undefined || row === null || bestTimeCell === undefined) {
      throw new Error('No constellation row off the map');
    }

    fireEvent.click(button);

    const shown = fromLocalInputValue(timeInput().value, 'Europe/Paris');
    if (shown === null) throw new Error('The time input holds no valid instant');
    expect(timeInput().value).not.toBe(before);
    expect(formatClock(shown, 'en', 'Europe/Paris')).toBe(bestTimeCell.textContent);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(row.textContent).toContain('Visible now');
  });

  test('removes a constellation unchecked in the list from the map', async () => {
    renderRoute('/en/sky');
    await screen.findByRole('region', { name: 'Visible constellations' });
    const [badge] = screen.getAllByText('Visible now');
    const name = badge?.closest('th')?.querySelector('button')?.textContent ?? null;
    const code = [...document.querySelectorAll('.sky-map__figure')]
      .map((figure) => figure.getAttribute('data-constellation') ?? '')
      .find((constellation) => constellationName(i18nFor('en').t, constellation) === name);
    if (name === null || code === undefined) throw new Error('No listed constellation on the map');

    const checkbox = screen.getByRole('checkbox', { name: `Show ${name} on the map` });

    fireEvent.click(checkbox);
    expect(document.querySelector(`[data-constellation="${code}"]`)).toBeNull();

    fireEvent.click(checkbox);
    expect(document.querySelector(`[data-constellation="${code}"]`)).not.toBeNull();
  });

  test('hides and shows every constellation on the map', async () => {
    renderRoute('/en/sky');
    await screen.findByRole('region', { name: 'Visible constellations' });
    const count = drawnFigures().length;
    expect(count).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Hide all' }));
    expect(drawnFigures()).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(drawnFigures()).toHaveLength(count);
  });

  test('names the constellation under the pointer', async () => {
    renderRoute('/en/sky');
    await screen.findByRole('heading', { level: 1, name: 'Sky over Paris' });
    expect(mapLabel()).toBeNull();

    const figure = firstFigure();
    const code = figure.getAttribute('data-constellation') ?? '';
    fireEvent.pointerEnter(figure);

    expect(mapLabel()?.textContent).toBe(constellationName(i18nFor('en').t, code));
  });

  test('removes the name when the pointer leaves', async () => {
    renderRoute('/en/sky');
    await screen.findByRole('heading', { level: 1, name: 'Sky over Paris' });
    const figure = firstFigure();
    fireEvent.pointerEnter(figure);

    fireEvent.pointerLeave(figure);

    expect(mapLabel()).toBeNull();
  });

  test('drops the highlight of a constellation the new place does not list', async () => {
    writeStoredFavorites([
      { id: 'f1', name: 'Paris', ...paris },
      { id: 'f2', name: 'Sydney', latitude: -33.87, longitude: 151.21 },
    ]);
    renderRoute('/en/sky');
    await screen.findByRole('heading', { level: 1, name: 'Sky over Paris' });
    fireEvent.click(screen.getByRole('button', { name: 'Highlight Cassiopeia' }));

    fireEvent.change(screen.getByLabelText('Place'), { target: { value: 'f2' } });
    await screen.findByRole('heading', { level: 1, name: 'Sky over Sydney' });

    expect(screen.queryByRole('button', { name: 'Highlight Cassiopeia' })).toBeNull();
    expect(mapDescription()).not.toContain('Cassiopeia');
  });

  test('says the sky does not get dark at a place in its midnight sun', async () => {
    vi.setSystemTime(new Date('2026-06-21T22:00:00Z'));
    renderRoute('/en/sky?lat=78.22&lon=15.65');

    expect(await screen.findByText('The sky does not get dark enough tonight.')).toBeTruthy();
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
