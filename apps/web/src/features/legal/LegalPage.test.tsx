import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, stubApi } from '../../test/stub-api.ts';

beforeEach(() => {
  stubApi({ '/api/auth/get-session': json(200, null) });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('legal notices', () => {
  test('show the publisher and host configured for the instance', async () => {
    vi.stubEnv('VITE_LEGAL_PUBLISHER_NAME', 'Star Club');
    vi.stubEnv('VITE_LEGAL_PUBLISHER_STATUS', 'Association loi 1901');
    vi.stubEnv('VITE_LEGAL_HOST_NAME', 'Home server');
    renderRoute('/en/legal');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getByText('Star Club')).toBeTruthy();
    expect(screen.getByText('Association loi 1901')).toBeTruthy();
    expect(screen.getByText('Home server')).toBeTruthy();
  });

  test('link the contact email of the instance', async () => {
    vi.stubEnv('VITE_LEGAL_CONTACT_EMAIL', 'legal@star.club');
    renderRoute('/en/legal');

    const link = await screen.findByRole('link', { name: 'legal@star.club' });
    expect(link.getAttribute('href')).toBe('mailto:legal@star.club');
  });

  test('say a value is not provided when it is missing or blank', async () => {
    vi.stubEnv('VITE_LEGAL_DIRECTOR', '   ');
    renderRoute('/fr/legal');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getAllByText('Non renseigné par cette instance').length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: /@/ })).toBeNull();
  });
});
