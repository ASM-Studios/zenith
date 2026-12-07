import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ConstellationVisibility } from '@zenith/core';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { ConstellationRow } from './ConstellationRow.tsx';

afterEach(cleanup);

const orion: ConstellationVisibility = {
  constellation: 'Ori',
  window: { from: new Date('2026-12-07T19:00:00Z'), to: new Date('2026-12-08T04:00:00Z') },
  bestTime: new Date('2026-12-08T00:10:00Z'),
  altitude: 41.6,
  azimuth: 180,
  direction: 'S',
};

function renderRow(props: Partial<Parameters<typeof ConstellationRow>[0]> = {}) {
  const onSelect = vi.fn<(constellation: string) => void>();
  const onHover = vi.fn<(constellation: string | null) => void>();
  const onToggleHidden = vi.fn<(constellation: string) => void>();
  render(
    <I18nextProvider i18n={i18nFor('en')}>
      <table>
        <tbody>
          <ConstellationRow
            visibility={orion}
            timeZone="Europe/Paris"
            highlighted={false}
            hovered={false}
            onMap={true}
            drawn={true}
            onToggleHidden={onToggleHidden}
            onSelect={onSelect}
            onHover={onHover}
            {...props}
          />
        </tbody>
      </table>
    </I18nextProvider>,
  );
  return { onSelect, onHover, onToggleHidden };
}

describe('constellation row', () => {
  test('marks the constellations visible at the shown time', () => {
    renderRow({ onMap: true });
    expect(screen.getByText('Visible now')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Highlight Orion' })).toBeTruthy();

    cleanup();
    renderRow({ onMap: false });
    expect(screen.queryByText('Visible now')).toBeNull();
  });

  test('labels the button with the best time when off the map', () => {
    renderRow({ onMap: false });

    expect(screen.getByRole('button', { name: 'Show Orion at 01:10 AM' })).toBeTruthy();
  });

  test('selects the constellation from its button', () => {
    const { onSelect } = renderRow({ highlighted: true });

    const button = screen.getByRole('button', { name: 'Highlight Orion' });
    expect(button.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(button);
    expect(onSelect).toHaveBeenCalledWith('Ori');
  });

  test('unchecks a constellation to hide it', () => {
    const { onToggleHidden } = renderRow({ drawn: true });

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Show Orion on the map' });
    expect(checkbox.checked).toBe(true);
    fireEvent.click(checkbox);
    expect(onToggleHidden).toHaveBeenCalledWith('Ori');

    cleanup();
    renderRow({ drawn: false });
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Show Orion on the map' }).checked).toBe(false);
  });

  test('reports the hovered row', () => {
    const { onHover } = renderRow();

    const row = screen.getByRole('row');
    fireEvent.pointerEnter(row);
    expect(onHover).toHaveBeenLastCalledWith('Ori');

    fireEvent.pointerLeave(row);
    expect(onHover).toHaveBeenLastCalledWith(null);
  });
});
