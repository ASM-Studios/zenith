import { cleanup, render, screen } from '@testing-library/react';
import { WEATHER_CONDITIONS } from '@zenith/core';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { ConditionIcon } from './ConditionIcon.tsx';

afterEach(cleanup);

function renderIcon(condition: (typeof WEATHER_CONDITIONS)[number], language: 'en' | 'fr' = 'en') {
  return render(
    <I18nextProvider i18n={i18nFor(language)}>
      <ConditionIcon condition={condition} />
    </I18nextProvider>,
  );
}

describe('condition icon', () => {
  test.each(WEATHER_CONDITIONS)('draws an icon labelled with the translated condition "%s"', (condition) => {
    renderIcon(condition);

    const icon = screen.getByRole('img');
    expect(icon.getAttribute('aria-label')).not.toBe(`weather.conditions.${condition}`);
    expect(icon.querySelector('svg')).toBeTruthy();
  });

  test('shows the condition name as the label and the tooltip', () => {
    renderIcon('cloudy', 'fr');

    const icon = screen.getByRole('img', { name: 'Nuageux' });
    expect(icon.getAttribute('title')).toBe('Nuageux');
    expect(icon.className).toContain('weather-icon--cloud');
  });
});
