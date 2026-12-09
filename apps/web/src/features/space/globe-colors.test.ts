import { afterEach, describe, expect, test, vi } from 'vitest';
import { readGlobeColors, watchColorScheme } from './globe-colors.ts';
import { stubColorScheme } from './globe-test-doubles.ts';

const TOKENS = ['--page', '--text-muted', '--border'];

afterEach(() => {
  TOKENS.forEach((token) => document.documentElement.style.removeProperty(token));
  vi.unstubAllGlobals();
});

describe('globe colors', () => {
  test('reads the ocean, land and graticule colours from the CSS tokens', () => {
    document.documentElement.style.setProperty('--page', ' #0f1115 ');
    document.documentElement.style.setProperty('--text-muted', '#8791a3');
    document.documentElement.style.setProperty('--border', '#272c36');

    expect(readGlobeColors()).toEqual({ ocean: '#0f1115', land: '#8791a3', graticule: '#272c36' });
  });

  test('falls back to the light colours when a token is missing', () => {
    document.documentElement.style.setProperty('--page', '#0f1115');

    expect(readGlobeColors()).toEqual({ ocean: '#0f1115', land: '#6b7585', graticule: '#e3e7ee' });
  });

  test('calls back when the colour scheme changes and stops after unsubscribe', () => {
    const scheme = stubColorScheme();
    const onChange = vi.fn<() => void>();

    const unsubscribe = watchColorScheme(onChange);
    scheme.fire();
    unsubscribe();
    scheme.fire();

    expect(scheme.matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(scheme.listenerCount()).toBe(0);
  });
});
