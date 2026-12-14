import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, stubApi } from '../../test/stub-api.ts';

const session = json(200, { session: {}, user: { name: 'Ada', email: 'ada@example.com', emailVerified: true } });
const exported = { profile: { email: 'ada@example.com' }, locations: [] };

let createObjectURL: ReturnType<typeof vi.fn<(blob: Blob) => string>>;
let savedFiles: string[];

beforeEach(() => {
  createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:export');
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn<(url: string) => void>() }));
  savedFiles = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    savedFiles.push(this.download);
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function openSettings(language = 'en') {
  renderRoute(`/${language}/settings`);
  return screen.findByRole('button', { name: language === 'en' ? 'Download my data' : 'Télécharger mes données' });
}

describe('account data export', () => {
  test('the download button saves the exported account as a JSON file', async () => {
    const fetch = stubApi({ '/api/auth/get-session': session, 'GET /api/me/export': json(200, exported) });

    fireEvent.click(await openSettings());

    await waitFor(() => expect(savedFiles).toEqual(['zenith-account.json']));
    expect(fetch.mock.calls.some(([input]) => input === '/api/me/export')).toBe(true);
    expect(JSON.parse(await createObjectURL.mock.calls[0]![0].text())).toEqual(exported);
  });

  test('an unverified account is asked to verify its email instead of downloading', async () => {
    stubApi({ '/api/auth/get-session': json(200, { session: {}, user: { name: 'Ada', email: 'ada@example.com' } }) });
    renderRoute('/en/settings');

    expect(await screen.findByText('Verify your email address to download your data.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Download my data' })).toBeNull();
  });

  test('a failed export shows an error and saves nothing', async () => {
    stubApi({
      '/api/auth/get-session': session,
      'GET /api/me/notification-rules': json(200, { rules: [] }),
      'GET /api/me/export': json(500, {}),
    });

    fireEvent.click(await openSettings('fr'));

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(savedFiles).toEqual([]);
  });
});
