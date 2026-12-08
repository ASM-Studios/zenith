import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, stubApi } from '../../test/stub-api.ts';
import { supportsWebGl } from './webgl-support.ts';

vi.mock('./webgl-support.ts');

beforeEach(() => {
  stubApi({ '/api/auth/get-session': json(200, null) });
  vi.mocked(supportsWebGl).mockReturnValue(false);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('space weather page', () => {
  test('opens on the space weather title, the WebGL fallback and its nav link', async () => {
    renderRoute('/en/space-weather');

    expect(await screen.findByRole('heading', { level: 1, name: 'Space weather' })).toBeTruthy();
    expect(screen.getByText('This browser cannot draw the 3D globe because WebGL is not available.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Space weather' }).getAttribute('href')).toBe('/en/space-weather');
  });
});
