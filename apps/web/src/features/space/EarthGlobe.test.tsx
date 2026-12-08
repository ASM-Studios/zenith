import { cleanup, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { EarthGlobe } from './EarthGlobe.tsx';
import { fakeRenderer, stubColorScheme, stubResizeObserver } from './globe-test-doubles.ts';
import { createWebGlRenderer } from './webgl-renderer.ts';
import { supportsWebGl } from './webgl-support.ts';

vi.mock('./webgl-support.ts');
vi.mock('./webgl-renderer.ts');

const hint =
  'Drag to turn the globe, scroll or pinch to zoom. When the globe has focus, the arrow keys turn it and the + and - keys zoom.';

function renderGlobe({ strict = false } = {}) {
  const globe = (
    <I18nextProvider i18n={i18nFor('en')}>
      <EarthGlobe />
    </I18nextProvider>
  );
  return render(strict ? <StrictMode>{globe}</StrictMode> : globe);
}

let created: Array<ReturnType<typeof fakeRenderer>>;

function createdRenderer(index: number) {
  const renderer = created[index];
  if (renderer === undefined) throw new Error(`no renderer was created at ${index}`);
  return renderer;
}

beforeEach(() => {
  stubResizeObserver();
  stubColorScheme();
  vi.mocked(supportsWebGl).mockReturnValue(true);
  created = [];
  vi.mocked(createWebGlRenderer).mockImplementation(() => {
    const renderer = fakeRenderer();
    created.push(renderer);
    return renderer;
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('earth globe', () => {
  test('offers a focusable globe named Earth globe with its key hint and a canvas', () => {
    renderGlobe();

    const globe = screen.getByRole('group', { name: 'Earth globe', description: hint });
    expect(globe.tabIndex).toBe(0);
    expect(globe.querySelector('canvas')).toBeTruthy();
  });

  test('explains that the globe needs WebGL when it is not available', () => {
    vi.mocked(supportsWebGl).mockReturnValue(false);

    renderGlobe();

    expect(screen.getByText('This browser cannot draw the 3D globe because WebGL is not available.')).toBeTruthy();
    expect(screen.queryByRole('group')).toBeNull();
    expect(createWebGlRenderer).not.toHaveBeenCalled();
  });

  test('keeps one canvas and disposes the first view across a StrictMode remount', () => {
    const { unmount } = renderGlobe({ strict: true });

    const globe = screen.getByRole('group', { name: 'Earth globe' });
    expect(globe.querySelectorAll('canvas')).toHaveLength(1);
    expect(createWebGlRenderer).toHaveBeenCalledTimes(2);
    const first = createdRenderer(0);
    const second = createdRenderer(1);
    expect(first.dispose).toHaveBeenCalledTimes(1);
    expect(second.dispose).not.toHaveBeenCalled();

    unmount();

    expect(second.dispose).toHaveBeenCalledTimes(1);
    expect(document.querySelector('canvas')).toBeNull();
  });
});
