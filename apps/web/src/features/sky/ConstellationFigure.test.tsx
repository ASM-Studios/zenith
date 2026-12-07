import { cleanup, fireEvent, render } from '@testing-library/react';
import type { SkyMapLine } from '@zenith/core';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { ConstellationFigure } from './ConstellationFigure.tsx';

afterEach(cleanup);

const orionLines: readonly SkyMapLine[] = [
  { constellation: 'Ori', from: { x: 0, y: 0 }, to: { x: 0.5, y: 0.25 } },
  { constellation: 'Ori', from: { x: 0.5, y: 0.25 }, to: { x: -0.25, y: 0.5 } },
];

type FigureState = { highlighted?: boolean; hovered?: boolean; dimmed?: boolean };

function renderFigure(state: FigureState = {}) {
  const onHover = vi.fn<(constellation: string | null) => void>();
  const onSelect = vi.fn<(constellation: string) => void>();
  const { container } = render(
    <svg>
      <ConstellationFigure
        constellation="Ori"
        lines={orionLines}
        highlighted={state.highlighted ?? false}
        hovered={state.hovered ?? false}
        dimmed={state.dimmed ?? false}
        onHover={onHover}
        onSelect={onSelect}
      />
    </svg>,
  );
  const figure = container.querySelector('[data-constellation="Ori"]');
  if (figure === null) {
    throw new Error('figure not rendered');
  }
  return { figure, onHover, onSelect };
}

describe('constellation figure', () => {
  test('draws a visible line and a hit line per segment', () => {
    const { figure } = renderFigure();

    const visible = figure.querySelectorAll('.sky-map__line');
    const hits = figure.querySelectorAll('.sky-map__hit');
    expect(visible).toHaveLength(orionLines.length);
    expect(hits).toHaveLength(orionLines.length);
    expect(visible[0]?.getAttribute('x2')).toBe('290.0');
    expect(visible[0]?.getAttribute('y2')).toBe('245.0');
    expect(hits[1]?.getAttribute('x2')).toBe('155.0');
  });

  test('reports the constellation when the pointer enters and null when it leaves', () => {
    const { figure, onHover } = renderFigure();

    fireEvent.pointerEnter(figure);
    fireEvent.pointerLeave(figure);

    expect(onHover.mock.calls).toEqual([['Ori'], [null]]);
  });

  test('selects the constellation on click', () => {
    const { figure, onSelect } = renderFigure();

    fireEvent.click(figure);

    expect(onSelect).toHaveBeenCalledExactlyOnceWith('Ori');
  });

  test('marks the figure highlighted, hovered and dimmed', () => {
    const plain = renderFigure().figure;
    expect(plain.getAttribute('class')).toBe('sky-map__figure');
    cleanup();

    const marked = renderFigure({ highlighted: true, hovered: true, dimmed: true }).figure;
    expect(marked.classList).toContain('sky-map__figure--highlighted');
    expect(marked.classList).toContain('sky-map__figure--hovered');
    expect(marked.classList).toContain('sky-map__figure--dimmed');
  });
});
