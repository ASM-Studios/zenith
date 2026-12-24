import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { City } from '@zenith/core';
import { i18nFor } from '../../i18n/i18n.ts';
import { montreal } from '../../test/cities.ts';
import { fill } from '../../test/fill-field.ts';
import { json, stubApi } from '../../test/stub-api.ts';
import { CitySearch } from './CitySearch.tsx';
import { debounceMs } from './useCitySearch.ts';

beforeEach(() => vi.useFakeTimers());

const countryLabel = 'Country';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function renderSearch(onPick = vi.fn<(city: City) => void>()) {
  render(
    <I18nextProvider i18n={i18nFor('en')}>
      <CitySearch onPick={onPick} />
    </I18nextProvider>,
  );
  return onPick;
}

async function search(query: string) {
  fill('Search a city', query);
  await act(() => vi.advanceTimersByTimeAsync(debounceMs));
}

describe('city search', () => {
  test('it waits for the debounce and sends one request for the last query', async () => {
    const fetch = stubApi({ '/api/cities?q=montreal&country=US': json(200, { cities: [montreal] }) });
    renderSearch();
    fill('Search a city', 'mon');
    fill('Search a city', 'montreal');
    await act(() => vi.advanceTimersByTimeAsync(debounceMs));

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Quebec, Canada')).toBeTruthy();
  });

  test('it credits GeoNames for the city data', () => {
    renderSearch();

    expect(screen.getByText('City data: GeoNames, CC BY 4.0')).toBeTruthy();
  });

  test('it does not search below two characters', async () => {
    const fetch = stubApi({});
    renderSearch();
    await search('m');

    expect(fetch).not.toHaveBeenCalled();
  });

  test('it hands the picked city over and clears the search', async () => {
    stubApi({ '/api/cities?q=montreal&country=US': json(200, { cities: [montreal] }) });
    const onPick = renderSearch();
    await search('montreal');
    fireEvent.click(screen.getByRole('button', { name: /Montréal/ }));

    expect(onPick).toHaveBeenCalledWith(montreal);
    expect(screen.queryByRole('list')).toBeNull();
  });

  test('it says when no city matches', async () => {
    stubApi({ '/api/cities?q=zzzz&country=US': json(200, { cities: [] }) });
    renderSearch();
    await search('zzzz');

    expect(screen.getByText('No city found.')).toBeTruthy();
  });

  test('it shows an error when the request fails', async () => {
    stubApi({ '/api/cities?q=montreal&country=US': json(500, {}) });
    renderSearch();
    await search('montreal');

    expect(screen.getByRole('alert').textContent).toContain('The city search failed');
  });

  test('it shows the loading state while waiting', () => {
    stubApi({});
    renderSearch();
    fill('Search a city', 'montreal');

    expect(screen.getByText('Searching...')).toBeTruthy();
  });

  test('it scopes the request to the country chosen by default from the browser language', async () => {
    const fetch = stubApi({ '/api/cities?q=montreal&country=US': json(200, { cities: [] }) });
    renderSearch();
    await search('montreal');

    expect(fetch).toHaveBeenCalledWith('/api/cities?q=montreal&country=US', expect.anything());
  });

  test('it searches again with the new country when the select changes', async () => {
    const fetch = stubApi({
      '/api/cities?q=montreal&country=US': json(200, { cities: [] }),
      '/api/cities?q=montreal&country=CA': json(200, { cities: [montreal] }),
    });
    renderSearch();
    await search('montreal');
    fireEvent.change(screen.getByLabelText(countryLabel), { target: { value: 'CA' } });

    expect(screen.getByText('Searching...')).toBeTruthy();
    await act(() => vi.advanceTimersByTimeAsync(debounceMs));

    expect(fetch).toHaveBeenLastCalledWith('/api/cities?q=montreal&country=CA', expect.anything());
    expect(screen.getByText('Quebec, Canada')).toBeTruthy();
  });

  test('it restores the stored country and stores a new choice', () => {
    window.localStorage.setItem('zenith.cityCountry', 'IT');
    stubApi({});
    renderSearch();

    expect(screen.getByLabelText<HTMLSelectElement>(countryLabel).value).toBe('IT');
    fireEvent.change(screen.getByLabelText(countryLabel), { target: { value: 'CA' } });

    expect(window.localStorage.getItem('zenith.cityCountry')).toBe('CA');
  });
});
