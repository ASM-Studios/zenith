import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { riseSet } from '@zenith/core';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { EphemerisPanel } from './EphemerisPanel.tsx';
import { formatClock } from './ephemeris-format.ts';
import { dayBounds } from './zoned-day.ts';

afterEach(cleanup);

const paris = { latitude: 48.8566, longitude: 2.3522 };
const tromso = { latitude: 69.65, longitude: 18.96 };
const noonInParis = new Date('2026-03-20T11:00:00Z');

function renderCard(location: typeof paris, now: Date) {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <EphemerisPanel location={location} now={now} />
    </I18nextProvider>,
  );
}

const texts = (id: string) => screen.queryAllByTestId(id).map((node) => node.textContent);

describe('sky chart', () => {
  test('is a single card holding the chart and the summary', () => {
    renderCard(paris, noonInParis);

    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1);
    expect(screen.getByRole('img', { name: /Altitude of the Sun, the Moon and the chosen planet/ })).toBeTruthy();
  });

  test('labels the Sun rise and set where its curve crosses the horizon', () => {
    renderCard(paris, noonInParis);
    const { from, to } = dayBounds('2026-03-20', 'Europe/Paris');
    const { rises, sets } = riseSet('sun', paris, from, to);

    expect(texts('sun-crossing')).toEqual([...rises, ...sets].map((time) => formatClock(time, 'en', 'Europe/Paris')));
  });

  test('labels the Moon crossings of the same day', () => {
    renderCard(paris, noonInParis);
    const { from, to } = dayBounds('2026-03-20', 'Europe/Paris');
    const { rises, sets } = riseSet('moon', paris, from, to);

    expect(texts('moon-crossing')).toEqual([...rises, ...sets].map((time) => formatClock(time, 'en', 'Europe/Paris')));
  });

  test('labels the crossings of the chosen planet on the chart', () => {
    renderCard(paris, noonInParis);
    const { from, to } = dayBounds('2026-03-20', 'Europe/Paris');
    const { rises, sets } = riseSet('venus', paris, from, to);

    expect(texts('venus-crossing')).toEqual([...rises, ...sets].map((time) => formatClock(time, 'en', 'Europe/Paris')));
    expect(screen.getAllByText('Venus').length).toBeGreaterThan(0);
  });

  test('labels no Sun crossing during the polar day', () => {
    renderCard(tromso, new Date('2026-06-21T10:00:00Z'));

    expect(texts('sun-crossing')).toEqual([]);
  });

  test('marks the current time on the fixed day of today', () => {
    renderCard(paris, noonInParis);

    expect(screen.getAllByTestId('now-marker')).toHaveLength(1);
  });

  test('has no current time mark on another day', () => {
    renderCard(paris, noonInParis);

    fireEvent.change(screen.getByLabelText('Day'), { target: { value: '2026-03-25' } });

    expect(screen.queryByTestId('now-marker')).toBeNull();
  });

  test('draws the next 24 hours from now when the window rolls', () => {
    renderCard(paris, noonInParis);
    const to = new Date(noonInParis.getTime() + 86_400_000);
    const { rises, sets } = riseSet('sun', paris, noonInParis, to);

    fireEvent.click(screen.getByRole('radio', { name: 'Next 24 hours' }));

    expect(screen.queryByLabelText('Day')).toBeNull();
    expect(texts('sun-crossing')).toEqual([...rises, ...sets].map((time) => formatClock(time, 'en', 'Europe/Paris')));
    expect(screen.getAllByTestId('now-marker')).toHaveLength(1);
  });

  test('goes back to the fixed day with the day picker', () => {
    renderCard(paris, noonInParis);

    fireEvent.click(screen.getByRole('radio', { name: 'Next 24 hours' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Fixed day' }));

    expect(screen.getByLabelText('Day')).toBeTruthy();
  });
});
