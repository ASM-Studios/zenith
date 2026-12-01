import { cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { stubCurrentConditions } from '@zenith/core/testing';
import { i18nFor } from '../../i18n/i18n.ts';
import { CurrentConditionsCard } from './CurrentConditionsCard.tsx';

afterEach(cleanup);

function renderCard(conditions: typeof stubCurrentConditions) {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <CurrentConditionsCard conditions={conditions} />
    </I18nextProvider>,
  );
}

describe('current conditions card', () => {
  test('shows the temperature, the condition and the wind direction', () => {
    renderCard(stubCurrentConditions);

    expect(screen.getByText('-2°C')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Clear' })).toBeTruthy();
    expect(screen.getByText('8 km/h from NE')).toBeTruthy();
  });

  test('leaves out the rows the source does not provide', () => {
    renderCard({ ...stubCurrentConditions, visibilityMeters: null });

    expect(screen.queryByText('Visibility')).toBeNull();
    expect(screen.getByText('Humidity')).toBeTruthy();
  });

  test('shows the wind speed alone when the source gives no direction', () => {
    renderCard({ ...stubCurrentConditions, windDirectionDegrees: null });

    expect(screen.getByText('8 km/h')).toBeTruthy();
  });

  test('leaves out the wind row when the source gives no wind speed', () => {
    renderCard({ ...stubCurrentConditions, windSpeedKmh: null });

    expect(screen.queryByText('Wind')).toBeNull();
  });
});
