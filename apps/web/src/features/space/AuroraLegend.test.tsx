import { cleanup, render, screen, within } from '@testing-library/react';
import type { AuroraGridPoint } from '@zenith/core';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import type { ReadingState } from '../weather/reading-state.ts';
import { formatTime } from '../weather/weather-format.ts';
import { AuroraLegend } from './AuroraLegend.tsx';
import { type AuroraOval, parseAuroraOvalReading } from './aurora-oval.ts';
import {
  auroraForecastTime,
  auroraReadingBody,
  auroraUpdatedAt,
  northPeakLine,
  southPeakLine,
} from './aurora-test-readings.ts';

afterEach(cleanup);

function readyState(points?: AuroraGridPoint[]): ReadingState<AuroraOval> {
  const { reading, oval } = parseAuroraOvalReading(auroraReadingBody(points));
  return { kind: 'ready', reading, data: oval };
}

function renderLegend(state: ReadingState<AuroraOval>) {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <AuroraLegend state={state} />
    </I18nextProvider>,
  );
}

describe('aurora legend', () => {
  test('says the aurora forecast is loading', () => {
    renderLegend({ kind: 'loading' });

    expect(screen.getByRole('region', { name: 'Aurora forecast' })).toBeTruthy();
    expect(screen.getByText('Loading...')).toBeTruthy();
  });

  test('alerts that the aurora forecast is unavailable', () => {
    renderLegend({ kind: 'unavailable' });

    expect(screen.getByRole('alert').textContent).toBe('This data is unavailable right now and no saved copy exists.');
  });

  test('states the 2 % and 18 % thresholds in text next to the colour scale', () => {
    const { container } = renderLegend(readyState([]));

    const scale = screen.getByRole('list', { name: 'Chance of an aurora overhead' });
    expect(
      within(scale)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([
      'Under 2 %: no activity, not drawn',
      '2 %: faint, rarely seen',
      '18 %: visible threshold',
      '50 %: likely',
      '90 % and more: very likely',
    ]);
    const swatches = Array.from(container.querySelectorAll('.aurora-legend__swatch'));
    expect(swatches.map((swatch) => swatch.getAttribute('aria-hidden'))).toEqual(['true', 'true', 'true', 'true']);
  });

  test('gives the strongest point of each hemisphere', () => {
    renderLegend(readyState());

    expect(screen.getByText(northPeakLine)).toBeTruthy();
    expect(screen.getByText(southPeakLine)).toBeTruthy();
  });

  test('says when a hemisphere has no activity', () => {
    renderLegend(readyState([]));

    expect(screen.getByText('Northern hemisphere: no activity.')).toBeTruthy();
    expect(screen.getByText('Southern hemisphere: no activity.')).toBeTruthy();
  });

  test('shows the forecast time, the update time and the NOAA source', () => {
    renderLegend(readyState([]));

    expect(
      screen.getByText(`Forecast for ${formatTime(auroraForecastTime, 'en')}, from the OVATION model.`),
    ).toBeTruthy();
    expect(screen.getByText(`Updated ${formatTime(auroraUpdatedAt, 'en')}`)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'NOAA SWPC' }).getAttribute('href')).toBe('https://www.swpc.noaa.gov');
  });
});
