import { describe, expect, it, vi } from 'vitest';
import { createApiClient, type Fetch } from '../../api/client.ts';
import { createSourcePreferencesApi } from './source-preferences-api.ts';

function apiWith(response: Response) {
  const fetch = vi.fn<Fetch>(async () => response);
  return { fetch, api: createSourcePreferencesApi(createApiClient({ getBaseUrl: () => '', fetch })) };
}

describe('source preferences api', () => {
  it('reads the saved preferences', async () => {
    const { api } = apiWith(Response.json({ sourcePreferences: { hourly: 'open-meteo' } }));

    await expect(api.fetch()).resolves.toEqual({ hourly: 'open-meteo' });
  });

  it('sends the preferences with a PUT', async () => {
    const { api, fetch } = apiWith(Response.json({ sourcePreferences: { daily: 'met-norway' } }));

    await api.save({ daily: 'met-norway' });

    expect(fetch.mock.calls[0]?.[1]).toMatchObject({
      method: 'PUT',
      body: '{"sourcePreferences":{"daily":"met-norway"}}',
    });
  });

  it('rejects an answer that is not a map of provider ids', async () => {
    const { api } = apiWith(Response.json({ sourcePreferences: { hourly: 3 } }));

    await expect(api.fetch()).rejects.toThrow(/provider ids/);
  });

  it('rejects an answer without preferences or with a list', async () => {
    await expect(apiWith(Response.json(null)).api.fetch()).rejects.toThrow(/provider ids/);
    await expect(apiWith(Response.json({ sourcePreferences: [] })).api.fetch()).rejects.toThrow(/provider ids/);
  });
});
