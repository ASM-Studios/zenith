import { cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import type { WeatherReading } from '@zenith/weather';
import { stubAttribution, stubCurrentConditions } from '@zenith/core/testing';
import { i18nFor } from '../../i18n/i18n.ts';
import type { ReadingState } from './reading-state.ts';
import { WeatherSection } from './WeatherSection.tsx';
import { formatTime } from './weather-format.ts';

afterEach(cleanup);

const updatedAt = new Date('2026-01-15T22:00:00Z');

function reading(status: WeatherReading['status']): WeatherReading {
  return {
    data: stubCurrentConditions,
    provider: { id: 'stub', attribution: stubAttribution },
    updatedAt,
    status,
  };
}

function renderSection(state: ReadingState<typeof stubCurrentConditions>) {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <WeatherSection title="Weather" state={state}>
        {(data) => <p>Temperature {data.temperatureCelsius}</p>}
      </WeatherSection>
    </I18nextProvider>,
  );
}

describe('weather section', () => {
  test('shows the source attribution and update time of a fresh reading', () => {
    renderSection({ kind: 'ready', reading: reading('fresh'), data: stubCurrentConditions });

    expect(screen.getByText(`Updated ${formatTime(updatedAt, 'en')}`)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Zenith stub' }).getAttribute('href')).toBe(stubAttribution.url);
    expect(screen.getByRole('link', { name: 'CC0 1.0' }).getAttribute('href')).toBe(stubAttribution.licenceUrl);
    expect(screen.queryByRole('status')).toBeNull();
  });

  test('shows the stale banner with the time of the saved data', () => {
    renderSection({ kind: 'ready', reading: reading('stale'), data: stubCurrentConditions });

    expect(screen.getByRole('status').textContent).toContain(formatTime(updatedAt, 'en'));
  });

  test('says the data is unavailable', () => {
    renderSection({ kind: 'unavailable' });

    expect(screen.getByRole('alert').textContent).toBe('This data is unavailable right now and no saved copy exists.');
  });
});
