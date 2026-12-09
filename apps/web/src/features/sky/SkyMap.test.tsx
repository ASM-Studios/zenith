import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { SkyMap as SkyMapData } from '@zenith/core';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { linesByConstellation } from './constellation-lines.ts';
import { SkyMap } from './SkyMap.tsx';
import { skyMapFixture, skyMapWithoutMoon } from './sky-map-fixture.ts';

afterEach(cleanup);

type Options = { highlighted?: string | null; hovered?: string | null; hidden?: ReadonlySet<string> };

function renderMap(map: SkyMapData, { highlighted = null, hovered = null, hidden = new Set<string>() }: Options = {}) {
  const onHover = vi.fn<(constellation: string | null) => void>();
  const onSelect = vi.fn<(constellation: string) => void>();
  const view = render(
    <I18nextProvider i18n={i18nFor('en')}>
      <SkyMap
        map={map}
        figures={linesByConstellation(map)}
        instant={new Date('2026-12-07T21:00:00Z')}
        timeZone="Europe/Paris"
        highlighted={highlighted}
        hovered={hovered}
        hidden={hidden}
        onHover={onHover}
        onSelect={onSelect}
      />
    </I18nextProvider>,
  );
  return { ...view, onHover, onSelect };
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
    const { container } = renderMap(skyMapFixture, { highlighted: 'Ori' });

    expect(container.querySelectorAll('.sky-map__figure--highlighted')).toHaveLength(1);
    expect(container.querySelector('.sky-map__figure--highlighted')?.getAttribute('data-constellation')).toBe('Ori');
    expect(container.querySelector('.sky-map__label')?.textContent).toBe('Orion');
    expect(container.querySelector('desc')?.textContent).toContain('Orion is highlighted.');
  });

  test('marks no line and draws no label without a highlight', () => {
    const { container } = renderMap(skyMapFixture);

    expect(container.querySelector('.sky-map__figure--highlighted')).toBeNull();
    expect(container.querySelector('.sky-map__label')).toBeNull();
  });

  test('prefers the hovered constellation over the highlighted one for the label', () => {
    const { container } = renderMap(skyMapFixture, { highlighted: 'Ori', hovered: 'Cyg' });

    expect(container.querySelector('.sky-map__label')?.textContent).toBe('Cygnus');
    expect(container.querySelector('.sky-map__figure--hovered')?.getAttribute('data-constellation')).toBe('Cyg');
    expect(container.querySelector('desc')?.textContent).toContain('Orion is highlighted.');
  });

  test('leaves out the hidden constellations', () => {
    const { container } = renderMap(skyMapFixture, { hidden: new Set(['Cyg']) });

    expect(container.querySelector('[data-constellation="Cyg"]')).toBeNull();
    expect(container.querySelector('[data-constellation="Ori"]')).not.toBeNull();
  });

  test('does not name a hidden constellation', () => {
    const { container } = renderMap(skyMapFixture, { hovered: 'Cyg', hidden: new Set(['Cyg']) });

    expect(container.querySelector('.sky-map__label')).toBeNull();
  });

  test('reports the constellation under the pointer', () => {
    const { container, onHover } = renderMap(skyMapFixture);

    const cygnus = container.querySelector('[data-constellation="Cyg"]');
    if (cygnus === null) throw new Error('Cygnus is not drawn');
    fireEvent.pointerEnter(cygnus);

    expect(onHover).toHaveBeenCalledWith('Cyg');
  });

  test('selects a constellation clicked on the map', () => {
    const { container, onSelect } = renderMap(skyMapFixture);

    const orion = container.querySelector('[data-constellation="Ori"]');
    if (orion === null) throw new Error('Orion is not drawn');
    fireEvent.click(orion);

    expect(onSelect).toHaveBeenCalledWith('Ori');
  });
});
