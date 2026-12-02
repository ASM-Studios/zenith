import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { culminations, riseSet, twilights } from '@zenith/core';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { EphemerisPanel } from './EphemerisPanel.tsx';
import { formatClock } from './ephemeris-format.ts';
import { dayBounds } from './zoned-day.ts';

afterEach(cleanup);

const paris = { latitude: 48.8566, longitude: 2.3522 };
const tromso = { latitude: 69.65, longitude: 18.96 };
const newYork = { latitude: 40.71, longitude: -74.01 };
const noonInParis = new Date('2026-03-20T11:00:00Z');

function renderPanel(location: typeof paris, now: Date, language: 'en' | 'fr' = 'en') {
  return render(
    <I18nextProvider i18n={i18nFor(language)}>
      <EphemerisPanel location={location} now={now} />
    </I18nextProvider>,
  );
}

const only = (dates: Date[]): Date => {
  const [first] = dates;
  if (!first) throw new Error('expected a time');
  return first;
};

const section = (name: string) => within(screen.getByRole('region', { name }));

describe('ephemeris panel', () => {
  test('shows the Sun times of the core in the time zone of the place', () => {
    renderPanel(paris, noonInParis);
    const { from, to } = dayBounds('2026-03-20', 'Europe/Paris');
    const { rises, sets } = riseSet('sun', paris, from, to);

    const sun = section('Sun');

    expect(sun.getByText('Sunrise').nextSibling?.textContent).toBe(formatClock(only(rises), 'en', 'Europe/Paris'));
    expect(sun.getByText('Sunset').nextSibling?.textContent).toBe(formatClock(only(sets), 'en', 'Europe/Paris'));
    expect(sun.getByText('Sunrise').nextSibling?.textContent).toMatch(/^0[67]:\d\d AM$/);
    expect(screen.getByText('Times in Europe/Paris')).toBeTruthy();
  });

  test('shows each twilight with its dawn and dusk', () => {
    renderPanel(paris, noonInParis);
    const { from, to } = dayBounds('2026-03-20', 'Europe/Paris');
    const nauticalDawn = only(twilights('nautical', paris, from, to).dawns);

    const twilight = section('Twilight');

    expect(twilight.getByRole('heading', { name: 'Civil' })).toBeTruthy();
    expect(twilight.getByRole('heading', { name: 'Astronomical' })).toBeTruthy();
    expect(twilight.getAllByText(formatClock(nauticalDawn, 'en', 'Europe/Paris')).length).toBeGreaterThan(0);
  });

  test('shows the start and end of the dark night', () => {
    renderPanel(paris, new Date('2026-01-15T11:00:00Z'));

    expect(section('Twilight').getByText(/^From \d\d:\d\d [AP]M to \d\d:\d\d [AP]M$/)).toBeTruthy();
  });

  test('shows the moon phase, illumination and the altitudes at the current time', () => {
    renderPanel(paris, new Date('2026-03-03T11:00:00Z'));

    const position = section('Position at 12:00 PM');

    expect(position.getByText('Full moon')).toBeTruthy();
    expect(position.getByText('Illumination').nextSibling?.textContent).toMatch(/^(9[7-9]|100)%$/);
    expect(position.getByText('Sun altitude').nextSibling?.textContent).toMatch(/°$/);
    expect(position.getByText('Moon altitude').nextSibling?.textContent).toMatch(/°$/);
  });

  test('says polar day instead of missing times', () => {
    renderPanel(tromso, new Date('2026-06-21T10:00:00Z'));

    expect(section('Sun').getByText('Polar day: the Sun stays above the horizon all day.')).toBeTruthy();
    expect(section('Twilight').getByText(/^No dark night/)).toBeTruthy();
  });

  test('says polar night instead of missing times', () => {
    renderPanel(tromso, new Date('2026-12-21T10:00:00Z'));

    expect(section('Sun').getByText('Polar night: the Sun stays below the horizon all day.')).toBeTruthy();
    expect(section('Twilight').getByText(/^From \d\d:\d\d [AP]M to \d\d:\d\d [AP]M$/)).toBeTruthy();
  });

  test('does not claim a dark day when the night starts after midnight', () => {
    renderPanel({ latitude: 60, longitude: 10 }, new Date('2026-04-16T10:00:00Z'));

    const twilight = section('Twilight');

    expect(twilight.queryByText(/^Dark all day/)).toBeNull();
    expect(twilight.queryByText(/^No dark night/)).toBeNull();
  });

  test('says it stays dark all day near the pole in midwinter', () => {
    renderPanel({ latitude: 89, longitude: 0 }, new Date('2026-12-21T10:00:00Z'));

    expect(section('Twilight').getByText(/^Dark all day/)).toBeTruthy();
  });

  test('recomputes when the day changes', () => {
    renderPanel(paris, noonInParis);
    const before = section('Sun').getByText('Sunrise').nextSibling?.textContent;

    fireEvent.change(screen.getByLabelText('Day'), { target: { value: '2026-06-21' } });

    const after = section('Sun').getByText('Sunrise').nextSibling?.textContent;
    expect(after).not.toBe(before);
    expect(after).toMatch(/^0[56]:\d\d AM$/);
  });

  test('recomputes when the place changes', () => {
    const view = renderPanel(paris, noonInParis);
    const before = section('Sun').getByText('Sunrise').nextSibling?.textContent;

    view.rerender(
      <I18nextProvider i18n={i18nFor('en')}>
        <EphemerisPanel location={newYork} now={noonInParis} />
      </I18nextProvider>,
    );

    expect(screen.getByText('Times in America/New_York')).toBeTruthy();
    expect(section('Sun').getByText('Sunrise').nextSibling?.textContent).not.toBe(before);
  });

  test('shows the rise, set, culmination and visibility of the chosen planet', () => {
    renderPanel(paris, noonInParis);
    const { from, to } = dayBounds('2026-03-20', 'Europe/Paris');
    const { rises, sets } = riseSet('venus', paris, from, to);
    const culmination = only(culminations('venus', paris, from, to));

    const venus = section('Venus');

    expect(venus.getByText('Rise').nextSibling?.textContent).toBe(formatClock(only(rises), 'en', 'Europe/Paris'));
    expect(venus.getByText('Set').nextSibling?.textContent).toBe(formatClock(only(sets), 'en', 'Europe/Paris'));
    expect(venus.getByText('Culmination').nextSibling?.textContent).toBe(
      formatClock(culmination, 'en', 'Europe/Paris'),
    );
    expect(venus.getByText('Magnitude').nextSibling?.textContent).toMatch(/^-?\d\.\d$/);
    expect(venus.getByText('Elongation').nextSibling?.textContent).toMatch(/°$/);
    expect(venus.getByText('Visibility').nextSibling?.textContent).toMatch(/star$/);
  });

  test('switches the planet section with the picker', () => {
    renderPanel(paris, noonInParis);

    fireEvent.change(screen.getByLabelText('Planet'), { target: { value: 'mars' } });

    expect(section('Mars').getByText('Culmination')).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Venus' })).toBeNull();
  });

  test('keeps the chosen planet when the picker reports an unknown value', () => {
    renderPanel(paris, noonInParis);

    fireEvent.change(screen.getByLabelText('Planet'), { target: { value: 'pluto' } });

    expect(section('Venus').getByText('Culmination')).toBeTruthy();
  });

  test('speaks the language of the app', () => {
    renderPanel(paris, noonInParis, 'fr');

    expect(screen.getByRole('region', { name: 'Soleil' })).toBeTruthy();
    expect(screen.getByText('Heures en Europe/Paris')).toBeTruthy();
  });
});
