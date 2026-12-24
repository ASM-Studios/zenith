import { dataSources } from '@zenith/core';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, stubApi } from '../../test/stub-api.ts';

beforeEach(() => {
  stubApi({ '/api/auth/get-session': json(200, null) });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function heading() {
  return (await screen.findByRole('heading', { level: 1 })).textContent;
}

describe('legal pages', () => {
  test.each([
    ['/en/legal', 'Legal notices'],
    ['/fr/legal', 'Mentions légales'],
    ['/en/privacy', 'Privacy and personal data'],
    ['/fr/privacy', 'Confidentialité et données personnelles'],
    ['/en/sources', 'Sources and licenses'],
    ['/fr/sources', 'Sources et licences'],
  ])('each legal page renders its title at %s', async (path, title) => {
    renderRoute(path);
    expect(await heading()).toBe(title);
  });

  test('following a footer link opens the page in the current language', async () => {
    const router = renderRoute('/fr/');
    fireEvent.click(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Confidentialité' }));
    expect(await heading()).toBe('Confidentialité et données personnelles');
    expect(router.state.location.pathname).toBe('/fr/privacy');
  });

  test('the sources page credits every data provider', async () => {
    renderRoute('/en/sources');
    await heading();
    for (const source of dataSources) {
      expect(screen.getByRole('link', { name: source.name }).getAttribute('href')).toBe(source.url);
      for (const notice of source.notices ?? []) {
        expect(screen.getByText(notice)).toBeTruthy();
      }
    }
  });

  test.each([
    ['/en/privacy', 'Open the settings', '/en/settings'],
    ['/fr/privacy', 'Ouvrir les paramètres', '/fr/settings'],
  ])('the privacy page at %s links to the settings in the current language', async (path, name, href) => {
    renderRoute(path);
    await heading();
    expect(screen.getByRole('link', { name }).getAttribute('href')).toBe(href);
  });
});
