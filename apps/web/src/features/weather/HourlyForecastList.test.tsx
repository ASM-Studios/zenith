import { cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { stubHourlyForecast } from '@zenith/core/testing';
import { i18nFor } from '../../i18n/i18n.ts';
import { HourlyForecastList } from './HourlyForecastList.tsx';

afterEach(cleanup);

function renderList(hours: typeof stubHourlyForecast, timeZone = 'UTC') {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <HourlyForecastList hours={hours} timeZone={timeZone} />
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

  test('shows no text detail besides the hour and the temperature', () => {
    renderList([{ ...firstHour(), precipitationProbabilityPercent: 40, windSpeedKmh: 12, cloudCoverPercent: 80 }]);

    expect(screen.queryByText(/rain|km\/h|cloud/)).toBeNull();
  });

  test('draws each hour condition as a labelled icon', () => {
    renderList([{ ...firstHour(), condition: 'cloudy' }]);

    expect(screen.getByRole('img', { name: 'Cloudy' })).toBeTruthy();
  });

  test('labels each hour with its time only', () => {
    const { container } = renderList(stubHourlyForecast);

    const labels = Array.from(container.querySelectorAll('time'), (time) => time.textContent);
    expect(labels.every((label) => /^\d{2}:\d{2}$/.test(label))).toBe(true);
  });

  test('reads the hours and the weekday in the time zone of the place', () => {
    const { container } = renderList([{ ...firstHour(), time: '2026-01-15T22:00:00Z' }], 'Asia/Tokyo');

    expect(container.querySelector('time')?.textContent).toBe('07:00');
    expect(container.querySelector('.weather-hourly__day')?.textContent).toBe('Fri');
  });

  test('shows the weekday on the first hour and where the day changes', () => {
    const hour = firstHour();
    const times = ['2026-01-15T22:00:00Z', '2026-01-15T23:00:00Z', '2026-01-16T00:00:00Z', '2026-01-16T01:00:00Z'];
    const { container } = renderList(times.map((time) => Object.assign({}, hour, { time })));

    const markers = Array.from(container.querySelectorAll('.weather-hourly__day'), (day) => day.textContent);
    expect(markers).toEqual(['Thu', '', 'Fri', '']);
  });

  test('draws a hidden temperature curve through every hour', () => {
    const { container } = renderList(stubHourlyForecast);

    const curve = container.querySelector('svg.weather-hourly__curve');
    expect(curve?.getAttribute('aria-hidden')).toBe('true');
    const line = curve?.querySelector('.weather-hourly__line')?.getAttribute('d');
    expect(line?.split(/[ML]/).filter(Boolean)).toHaveLength(48);
  });

  test('frames the curve with a line at its top and its bottom', () => {
    const { container } = renderList(stubHourlyForecast);

    expect(container.querySelectorAll('.weather-hourly__frame')).toHaveLength(2);
  });

  test('draws no curve when the forecast has no hours', () => {
    const { container } = renderList([]);

    expect(container.querySelector('svg')).toBeNull();
  });

  test('colours each hourly temperature', () => {
    renderList([{ ...firstHour(), temperatureCelsius: 30 }]);

    expect(screen.getByText('30°C').style.getPropertyValue('--temperature-hue')).toBe('0');
  });
});
