import { afterEach, describe, expect, test, vi } from 'vitest';
import { json, sentBody, stubApi } from '../../test/stub-api.ts';
import { sourcePreferencesStorageKey } from './source-preferences-storage.ts';
import { chooseSource, loadSourcePreferences } from './source-preferences-store.ts';

const path = '/api/me/preferences';

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('source preferences store', () => {
  test('keeps the choices in the browser while signed out', async () => {
    const fetch = stubApi({});

    const chosen = await chooseSource(false, { daily: 'open-meteo' }, 'hourly', 'met-norway');

    expect(chosen).toEqual({ daily: 'open-meteo', hourly: 'met-norway' });
    expect(await loadSourcePreferences(false)).toEqual(chosen);
    expect(fetch).not.toHaveBeenCalled();
  });

  test('forgets a data type set back to automatic', async () => {
    stubApi({});

    expect(await chooseSource(false, { hourly: 'met-norway' }, 'hourly', null)).toEqual({});
    expect(localStorage.getItem(sourcePreferencesStorageKey)).toBeNull();
  });

  test('sends the whole map to the account when signed in', async () => {
    const fetch = stubApi({ [`PUT ${path}`]: json(200, { sourcePreferences: { daily: 'a', hourly: 'b' } }) });

    await chooseSource(true, { daily: 'a' }, 'hourly', 'b');

    expect(sentBody(fetch, path)).toEqual({ sourcePreferences: { daily: 'a', hourly: 'b' } });
  });

  test('merges the local choices into the account at sign-in and empties them', async () => {
    localStorage.setItem(sourcePreferencesStorageKey, JSON.stringify({ hourly: 'b' }));
    const fetch = stubApi({
      [`GET ${path}`]: json(200, { sourcePreferences: { daily: 'a', hourly: 'a' } }),
      [`PUT ${path}`]: json(200, { sourcePreferences: { daily: 'a', hourly: 'b' } }),
    });

    expect(await loadSourcePreferences(true)).toEqual({ daily: 'a', hourly: 'b' });
    expect(sentBody(fetch, path)).toEqual({ sourcePreferences: { daily: 'a', hourly: 'b' } });
    expect(localStorage.getItem(sourcePreferencesStorageKey)).toBeNull();
  });

  test('reads the account choices at sign-in when the browser has none', async () => {
    stubApi({ [`GET ${path}`]: json(200, { sourcePreferences: { daily: 'a' } }) });

    expect(await loadSourcePreferences(true)).toEqual({ daily: 'a' });
  });

  test('ignores a stored value that is not a map of sources', async () => {
    localStorage.setItem(sourcePreferencesStorageKey, '["met-norway"]');

    expect(await loadSourcePreferences(false)).toEqual({});
  });

  test('refuses an account answer without a map of sources', async () => {
    stubApi({ [`GET ${path}`]: json(200, { sourcePreferences: ['a'] }) });

    await expect(loadSourcePreferences(true)).rejects.toThrow(TypeError);
    stubApi({ [`GET ${path}`]: json(200, {}) });
    await expect(loadSourcePreferences(true)).rejects.toThrow(TypeError);
  });
});
