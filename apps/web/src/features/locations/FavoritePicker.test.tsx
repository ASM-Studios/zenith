import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, describe, expect, test } from 'vitest';
import type { Favorite } from '../../api/locations.ts';
import { i18nFor } from '../../i18n/i18n.ts';
import type { WeatherLocation } from '../weather/weather-location.ts';
import { FavoritePicker } from './FavoritePicker.tsx';

afterEach(cleanup);

const favorites: readonly Favorite[] = [
  { id: 'paris', name: 'Paris', latitude: 48.85, longitude: 2.35 },
  { id: 'lyon', name: 'Lyon', latitude: 45.76, longitude: 4.84 },
];

function CurrentSearch() {
  return <output aria-label="search">{useLocation().search}</output>;
}

function renderPicker(list: readonly Favorite[], location: WeatherLocation) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <>
            <FavoritePicker favorites={list} location={location} />
            <CurrentSearch />
          </>
        ),
      },
    ],
    { initialEntries: ['/'] },
  );
  render(
    <I18nextProvider i18n={i18nFor('en')}>
      <RouterProvider router={router} />
    </I18nextProvider>,
  );
}

function picker() {
  const element = screen.getByRole('combobox', { name: 'Place' });
  if (!(element instanceof HTMLSelectElement)) {
    throw new Error('the favorite picker is not a select element');
  }
  return element;
}

describe('favorite picker', () => {
  test('renders nothing without favorites', () => {
    renderPicker([], { name: 'Paris', latitude: 48.85, longitude: 2.35 });

    expect(screen.queryByRole('combobox')).toBeNull();
  });

  test('selects the favorite matching the shown place', () => {
    renderPicker(favorites, { name: null, latitude: 45.76, longitude: 4.84 });

    expect(picker().value).toBe('lyon');
    expect(screen.queryByRole('option', { name: 'Other place' })).toBeNull();
  });

  test('offers "Other place" when the shown place is not a favorite', () => {
    renderPicker(favorites, { name: 'Nice', latitude: 43.7, longitude: 7.27 });

    expect(picker().value).toBe('');
    const other = screen.getByRole('option', { name: 'Other place' });
    expect(other instanceof HTMLOptionElement && other.disabled).toBe(true);
  });

  test('switches the URL to the chosen favorite (lat, lon, name)', () => {
    renderPicker(favorites, { name: 'Paris', latitude: 48.85, longitude: 2.35 });

    fireEvent.change(picker(), { target: { value: 'lyon' } });

    const search = new URLSearchParams(screen.getByRole('status', { name: 'search' }).textContent ?? '');
    expect(Object.fromEntries(search)).toEqual({ lat: '45.76', lon: '4.84', name: 'Lyon' });
  });
});
