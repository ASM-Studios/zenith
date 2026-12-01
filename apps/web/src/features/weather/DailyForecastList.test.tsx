import { cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { stubDailyForecast } from '@zenith/core/testing';
import { i18nFor } from '../../i18n/i18n.ts';
import { DailyForecastList } from './DailyForecastList.tsx';
import { formatTemperature } from './weather-format.ts';

afterEach(cleanup);

function renderList(days: typeof stubDailyForecast) {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <DailyForecastList days={days} />
    </I18nextProvider>,
  );
}

function firstDay() {
  const [day] = stubDailyForecast;
  if (day === undefined) {
    throw new Error('the stub daily forecast is empty');
  }
  return day;
}

describe('daily forecast list', () => {
  test('shows seven days with their temperature range', () => {
    renderList(stubDailyForecast);

    const items = screen.getAllByRole('listitem');
    const day = firstDay();
    const range = `${formatTemperature(day.temperatureMinCelsius, 'en')} to ${formatTemperature(day.temperatureMaxCelsius, 'en')}`;
    expect(items).toHaveLength(7);
    expect(items[0]?.textContent).toContain(range);
  });

  test('leaves out the values the source does not provide', () => {
    renderList([{ ...firstDay(), uvIndexMax: null }]);

    expect(screen.queryByText(/UV/)).toBeNull();
  });
  test('draws each day condition as a labelled icon', () => {
    renderList([{ ...firstDay(), condition: 'thunderstorm' }]);

    expect(screen.getByRole('img', { name: 'Thunderstorm' })).toBeTruthy();
  });
});
