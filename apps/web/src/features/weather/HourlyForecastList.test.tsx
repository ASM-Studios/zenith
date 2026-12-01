import { cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { stubHourlyForecast } from '@zenith/core/testing';
import { i18nFor } from '../../i18n/i18n.ts';
import { HourlyForecastList } from './HourlyForecastList.tsx';

afterEach(cleanup);

function renderList(hours: typeof stubHourlyForecast) {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <HourlyForecastList hours={hours} />
    </I18nextProvider>,
  );
}

function firstHour() {
  const [hour] = stubHourlyForecast;
  if (hour === undefined) {
    throw new Error('the stub hourly forecast is empty');
  }
  return hour;
}

describe('hourly forecast list', () => {
  test('shows one entry per forecast hour', () => {
    renderList(stubHourlyForecast);

    expect(screen.getAllByRole('listitem')).toHaveLength(48);
  });

  test('leaves out the values the source does not provide', () => {
    renderList([{ ...firstHour(), precipitationProbabilityPercent: null }]);

    expect(screen.queryByText(/chance of rain/)).toBeNull();
  });
  test('draws each hour condition as a labelled icon', () => {
    renderList([{ ...firstHour(), condition: 'cloudy' }]);

    expect(screen.getByRole('img', { name: 'Cloudy' })).toBeTruthy();
  });
});
