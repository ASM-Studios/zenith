import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../test/render-route.tsx';
import { json, stubApi } from '../test/stub-api.ts';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('site footer', () => {
  test('the footer links to the three pages in English when signed out', () => {
    stubApi({ '/api/auth/get-session': json(200, null) });
    renderRoute('/en/');

    const links = within(within(screen.getByRole('contentinfo')).getByRole('navigation', { name: 'Legal' }));
    expect(links.getByRole('link', { name: 'Legal notices' }).getAttribute('href')).toBe('/en/legal');
    expect(links.getByRole('link', { name: 'Privacy' }).getAttribute('href')).toBe('/en/privacy');
    expect(links.getByRole('link', { name: 'Sources and licenses' }).getAttribute('href')).toBe('/en/sources');
  });

  test('the footer links keep the French prefix and labels', () => {
    stubApi({ '/api/auth/get-session': json(200, null) });
    renderRoute('/fr/');

    const links = within(
      within(screen.getByRole('contentinfo')).getByRole('navigation', { name: 'Informations légales' }),
    );
    expect(links.getByRole('link', { name: 'Mentions légales' }).getAttribute('href')).toBe('/fr/legal');
    expect(links.getByRole('link', { name: 'Confidentialité' }).getAttribute('href')).toBe('/fr/privacy');
    expect(links.getByRole('link', { name: 'Sources et licences' }).getAttribute('href')).toBe('/fr/sources');
  });
});
