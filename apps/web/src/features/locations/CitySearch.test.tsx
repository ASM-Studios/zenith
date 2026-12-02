import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { City } from '../../api/cities.ts';
import { i18nFor } from '../../i18n/i18n.ts';
import { montreal } from '../../test/cities.ts';
import { fill } from '../../test/fill-field.ts';
import { json, stubApi } from '../../test/stub-api.ts';
import { CitySearch } from './CitySearch.tsx';
import { debounceMs } from './useCitySearch.ts';

beforeEach(() => vi.useFakeTimers());

afterEach(() => {
  cleanup();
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
    const fetch = stubApi({ '/api/cities?q=montreal': json(200, { cities: [montreal] }) });
    renderSearch();
    fill('Search a city', 'mon');
    fill('Search a city', 'montreal');
    await act(() => vi.advanceTimersByTimeAsync(debounceMs));

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Quebec, CA')).toBeTruthy();
  });

  test('it does not search below two characters', async () => {
    const fetch = stubApi({});
    renderSearch();
    await search('m');

    expect(fetch).not.toHaveBeenCalled();
  });

  test('it hands the picked city over and clears the search', async () => {
    stubApi({ '/api/cities?q=montreal': json(200, { cities: [montreal] }) });
    const onPick = renderSearch();
    await search('montreal');
    fireEvent.click(screen.getByRole('button', { name: /Montréal/ }));

    expect(onPick).toHaveBeenCalledWith(montreal);
    expect(screen.queryByRole('list')).toBeNull();
  });

  test('it says when no city matches', async () => {
    stubApi({ '/api/cities?q=zzzz': json(200, { cities: [] }) });
    renderSearch();
    await search('zzzz');

    expect(screen.getByText('No city found.')).toBeTruthy();
  });

  test('it shows an error when the request fails', async () => {
    stubApi({ '/api/cities?q=montreal': json(500, {}) });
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
});
