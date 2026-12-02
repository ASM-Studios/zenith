import { cleanup, render, screen, within } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { PlanetSection } from './PlanetSection.tsx';
import type { PlanetDay } from './sky-day.ts';

afterEach(cleanup);

const appearance = { magnitude: -4.2, elongation: 30, visibility: 'evening' as const };

function renderSection(planet: PlanetDay) {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <PlanetSection planet={planet} timeZone="Europe/Paris" />
    </I18nextProvider>,
  );
}

describe('planet section', () => {
  test('says None this day for each missing time of a crossing planet', () => {
    renderSection({ body: 'venus', rises: [], sets: [], culminations: [], presence: 'crossing', appearance });

    const section = within(screen.getByRole('region', { name: 'Venus' }));

    expect(section.getByText('Rise').nextSibling?.textContent).toBe('None this day');
    expect(section.getByText('Set').nextSibling?.textContent).toBe('None this day');
    expect(section.getByText('Culmination').nextSibling?.textContent).toBe('None this day');
    expect(section.getByText('Visibility').nextSibling?.textContent).toBe('Evening star');
  });

  test('says the planet stays below the horizon all day', () => {
    renderSection({ body: 'mars', rises: [], sets: [], culminations: [], presence: 'below', appearance });

    expect(screen.getByText('Stays below the horizon all day.')).toBeTruthy();
  });
});
