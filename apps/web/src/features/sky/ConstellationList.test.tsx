import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ObservingNight } from '@zenith/core';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { ConstellationList } from './ConstellationList.tsx';
import { cygnusVisibility, orionVisibility } from './constellation-visibility-fixture.ts';

afterEach(cleanup);

const night: ObservingNight = { from: new Date('2026-12-07T17:30:00Z'), to: new Date('2026-12-08T06:30:00Z') };

function renderList(props: Partial<Parameters<typeof ConstellationList>[0]> = {}) {
  const onSelect = vi.fn<(constellation: string) => void>();
  const onHover = vi.fn<(constellation: string | null) => void>();
  const onToggleHidden = vi.fn<(constellation: string) => void>();
  render(
    <I18nextProvider i18n={i18nFor('en')}>
      <ConstellationList
        night={night}
        visibilities={[orionVisibility, cygnusVisibility]}
        timeZone="Europe/Paris"
        highlighted={null}
        hovered={null}
        onMap={new Set<string>()}
        hidden={new Set<string>()}
        onToggleHidden={onToggleHidden}
        onShowAll={vi.fn<() => void>()}
        onHideAll={vi.fn<() => void>()}
        onSelect={onSelect}
        onHover={onHover}
        {...props}
      />
    </I18nextProvider>,
  );
  return { onSelect, onHover, onToggleHidden };
}

describe('constellation list', () => {
  test('gives one row per constellation with its window, best time, direction and altitude', () => {
    renderList();

    const cells = screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => [...row.children].map((cell) => cell.textContent));
    expect(cells).toEqual([
      ['', 'Orion', '08:00 PM to 05:00 AM', '01:10 AM', 'S', '41.6°'],
      ['', 'Cygnus', '08:00 PM to 05:00 AM', '01:10 AM', 'NW', '30°'],
    ]);
    expect(screen.getByRole('button', { name: 'Show all' })).toBeTruthy();
  });

  test('states the observing night in local time', () => {
    renderList();

    expect(screen.getByText(/Night from 06:30 PM to 07:30 AM/)).toBeTruthy();
  });

  test('asks to highlight a constellation with a toggle button', () => {
    const { onSelect } = renderList({ highlighted: 'Cyg', onMap: new Set(['Ori', 'Cyg']) });

    const orionToggle = screen.getByRole('button', { name: 'Highlight Orion' });
    expect(orionToggle.getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByRole('button', { name: 'Highlight Cygnus' }).getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(orionToggle);
    expect(onSelect).toHaveBeenCalledWith('Ori');
  });

  test('badges only the constellations drawn on the map', () => {
    renderList({ onMap: new Set(['Cyg']) });

    const badged = screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => row.querySelector('.sky-constellations__now')?.textContent ?? null);
    expect(badged).toEqual([null, 'Visible now']);
  });

  test('checks only the constellations not hidden', () => {
    const { onToggleHidden } = renderList({ hidden: new Set(['Cyg']) });

    const checked = screen.getAllByRole<HTMLInputElement>('checkbox').map((checkbox) => checkbox.checked);
    expect(checked).toEqual([true, false]);

    fireEvent.click(screen.getByRole('checkbox', { name: 'Show Cygnus on the map' }));
    expect(onToggleHidden).toHaveBeenCalledWith('Cyg');
  });

  test('marks the hovered row', () => {
    renderList({ hovered: 'Cyg' });

    const marked = screen.getAllByRole('row').map((row) => row.classList.contains('sky-constellations__row--hovered'));
    expect(marked).toEqual([false, false, true]);
  });

  test('says so when no constellation rises high enough', () => {
    renderList({ visibilities: [] });

    expect(screen.getByText('No constellation rises high enough tonight.')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Show all' })).toBeNull();
  });

  test('says so when the sky never gets dark', () => {
    renderList({ night: null, visibilities: [] });

    expect(screen.getByText('The sky does not get dark enough tonight.')).toBeTruthy();
    expect(screen.queryByText('No constellation rises high enough tonight.')).toBeNull();
  });
});
