import { describe, expect, it, vi } from 'vitest';
import { chooseSource, loadSourcePreferences, withChoice, type SourcePreferencesStores } from './source-preferences.ts';

function stores(signedIn: boolean, remoteState: Record<string, string> = {}) {
  const local = { saved: {} as Record<string, string> };
  const remote = {
    fetch: vi.fn<() => Promise<Record<string, string>>>(async () => remoteState),
    save: vi.fn<(preferences: Record<string, string>) => Promise<Record<string, string>>>(
      async (preferences) => preferences,
    ),
  };
  const value: SourcePreferencesStores = {
    signedIn,
    remote,
    local: {
      read: async () => local.saved,
      write: async (preferences) => {
        local.saved = preferences;
      },
    },
  };
  return { value, remote, local };
}

describe('withChoice', () => {
  it('sets one data type and keeps the others', () => {
    expect(withChoice({ hourly: 'open-meteo' }, 'daily', 'met-norway')).toEqual({
      hourly: 'open-meteo',
      daily: 'met-norway',
    });
  });

  it('removes the data type when the choice is automatic', () => {
    expect(withChoice({ hourly: 'open-meteo', daily: 'met-norway' }, 'daily', null)).toEqual({ hourly: 'open-meteo' });
  });
});

describe('choosing a source', () => {
  it('signed out keeps the choice on the phone and never calls the API', async () => {
    const { value, remote, local } = stores(false);

    await expect(chooseSource(value, 'daily', 'met-norway')).resolves.toEqual({ daily: 'met-norway' });

    expect(local.saved).toEqual({ daily: 'met-norway' });
    expect(remote.fetch).not.toHaveBeenCalled();
    expect(remote.save).not.toHaveBeenCalled();
  });

  it('signed in saves the choice together with the choices already on the server', async () => {
    const { value, remote } = stores(true, { hourly: 'open-meteo' });

    await chooseSource(value, 'daily', 'met-norway');

    expect(remote.save).toHaveBeenCalledWith({ hourly: 'open-meteo', daily: 'met-norway' });
  });

  it('signed in removes the data type when the choice is automatic', async () => {
    const { value, remote } = stores(true, { hourly: 'open-meteo', daily: 'met-norway' });

    await chooseSource(value, 'daily', null);

    expect(remote.save).toHaveBeenCalledWith({ hourly: 'open-meteo' });
  });

  it('keeps the choice on the phone when the server cannot be reached', async () => {
    const { value, remote, local } = stores(true);
    remote.fetch.mockRejectedValue(new Error('api down'));

    await expect(chooseSource(value, 'hourly', 'open-meteo')).resolves.toEqual({ hourly: 'open-meteo' });

    expect(local.saved).toEqual({ hourly: 'open-meteo' });
  });
});

describe('loading the sources', () => {
  it('signed out reads the phone', async () => {
    const { value, local } = stores(false);
    local.saved = { hourly: 'open-meteo' };

    await expect(loadSourcePreferences(value)).resolves.toEqual({ hourly: 'open-meteo' });
  });

  it('signed in reads the server', async () => {
    const { value } = stores(true, { daily: 'met-norway' });

    await expect(loadSourcePreferences(value)).resolves.toEqual({ daily: 'met-norway' });
  });

  it('signed in falls back to the phone when the server cannot be reached', async () => {
    const { value, remote, local } = stores(true);
    remote.fetch.mockRejectedValue(new Error('api down'));
    local.saved = { hourly: 'met-norway' };

    await expect(loadSourcePreferences(value)).resolves.toEqual({ hourly: 'met-norway' });
  });
});
