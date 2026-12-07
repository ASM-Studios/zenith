import { cleanup, render, screen } from '@testing-library/react';
import type { SkyMap as SkyMapData } from '@zenith/core';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { SkyMap } from './SkyMap.tsx';
import { skyMapFixture, skyMapWithoutMoon } from './sky-map-fixture.ts';

afterEach(cleanup);

function renderMap(map: SkyMapData, highlighted: string | null = null) {
  return render(
    <I18nextProvider i18n={i18nFor('en')}>
      <SkyMap map={map} instant={new Date('2026-12-07T21:00:00Z')} timeZone="Europe/Paris" highlighted={highlighted} />
    </I18nextProvider>,
  );
}

describe('sky map', () => {
  test('draws one star mark per star', () => {
    const { container } = renderMap(skyMapFixture);

    expect(container.querySelectorAll('.sky-map__star')).toHaveLength(skyMapFixture.stars.length);
  });

  test('labels the four cardinal points', () => {
    const { container } = renderMap(skyMapFixture);

    const labels = [...container.querySelectorAll('.sky-map__cardinal')].map((node) => node.textContent);
    expect(labels).toEqual(['N', 'E', 'S', 'W']);
  });

  test('draws the Moon only when the map has one', () => {
    const withoutMoon = renderMap(skyMapWithoutMoon);
    expect(withoutMoon.container.querySelector('.sky-map__moon')).toBeNull();
    cleanup();

    const withMoon = renderMap(skyMapFixture);
    expect(withMoon.container.querySelectorAll('.sky-map__moon')).toHaveLength(1);
  });

  test('names the image after its title and describes the time and the star count', () => {
    renderMap(skyMapFixture);

    const starCount = `with ${skyMapFixture.stars.length} stars`;
    const image = screen.getByRole('img', { name: new RegExp(`^Sky map Sky at .+ ${starCount}`) });
    expect(image.querySelector('desc')?.textContent).toContain(starCount);
  });

  test('thickens and names the highlighted constellation on the map', () => {
    const { container } = renderMap(skyMapFixture, 'Ori');

    expect(container.querySelectorAll('.sky-map__line--highlighted')).toHaveLength(1);
    expect(container.querySelector('.sky-map__label')?.textContent).toBe('Orion');
    expect(container.querySelector('desc')?.textContent).toContain('Orion is highlighted.');
  });

  test('marks no line and draws no label without a highlight', () => {
    const { container } = renderMap(skyMapFixture);

    expect(container.querySelector('.sky-map__line--highlighted')).toBeNull();
    expect(container.querySelector('.sky-map__label')).toBeNull();
  });
});
