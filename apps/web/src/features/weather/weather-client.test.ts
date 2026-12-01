import { afterEach, describe, expect, test } from 'vitest';
import { browserStorage, browserWeatherProviders } from './weather-client.ts';

afterEach(() => localStorage.clear());

describe('browser weather client parts', () => {
  test('keeps its readings in the local storage of the browser', async () => {
    await browserStorage.setItem('zenith:key', 'value');

    expect(localStorage.getItem('zenith:key')).toBe('value');
    expect(await browserStorage.getItem('zenith:key')).toBe('value');
  });

  test('falls back to every provider of the API, in its order', () => {
    expect(browserWeatherProviders().map((provider) => provider.id)).toEqual(['open-meteo', 'met-norway']);
  });
});
