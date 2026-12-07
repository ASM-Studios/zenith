import { cleanup, render, screen } from '@testing-library/react';
import type { SkyMap } from '@zenith/core';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { SkyMapLegend } from './SkyMapLegend.tsx';
import { skyMapFixture, skyMapWithoutMoon } from './sky-map-fixture.ts';

afterEach(cleanup);

function renderLegend(map: SkyMap) {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <SkyMapLegend map={map} magnitudeLimit={4.5} />
    </I18nextProvider>,
  );
}

describe('sky map legend', () => {
  test('lists the meaning of every symbol', () => {
    renderLegend(skyMapWithoutMoon);

    expect(screen.getByRole('region', { name: 'Legend' })).toBeTruthy();
    expect(screen.getAllByRole('listitem').map((item) => item.lastChild?.textContent)).toEqual([
      'Circle: the horizon, the zenith is at the centre',
      'Thin lines: constellation figures',
      'Dots: stars, larger when brighter',
      'Ring: the Moon',
      'Letters: cardinal points',
    ]);
  });

  test('states the star count and the magnitude limit', () => {
    renderLegend(skyMapWithoutMoon);

    expect(screen.getByText(`${skyMapFixture.stars.length} stars down to magnitude 4.5`)).toBeTruthy();
  });

  test('says the Moon is up with its illumination when the map has a Moon', () => {
    renderLegend(skyMapFixture);

    expect(screen.getByText('The Moon is up, 42% lit.')).toBeTruthy();
  });

  test('says the Moon is below the horizon when the map has none', () => {
    renderLegend(skyMapWithoutMoon);

    expect(screen.getByText('The Moon is below the horizon.')).toBeTruthy();
  });
});
