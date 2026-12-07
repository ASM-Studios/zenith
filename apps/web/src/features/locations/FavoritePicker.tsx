import { useId, type ChangeEvent, type JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import type { Favorite } from '../../api/locations.ts';
import type { WeatherLocation } from '../weather/weather-location.ts';

type FavoritePickerProps = { favorites: readonly Favorite[]; location: WeatherLocation };

export function FavoritePicker({ favorites, location }: FavoritePickerProps): JSX.Element | null {
  const { t } = useTranslation();
  const id = useId();
  const [, setSearchParams] = useSearchParams();

  if (favorites.length === 0) {
    return null;
  }

  const current = favorites.find(
    (favorite) => favorite.latitude === location.latitude && favorite.longitude === location.longitude,
  );

  function choose(event: ChangeEvent<HTMLSelectElement>) {
    const favorite = favorites.find((candidate) => candidate.id === event.target.value);
    if (favorite) {
      setSearchParams({ lat: String(favorite.latitude), lon: String(favorite.longitude), name: favorite.name });
    }
  }

  return (
    <div className="ephemeris-controls">
      <label htmlFor={id}>{t('locations.picker.label')}</label>
      <select id={id} className="weather-source-select" value={current?.id ?? ''} onChange={choose}>
        {current ? null : (
          <option value="" disabled>
            {t('locations.picker.other')}
          </option>
        )}
        {favorites.map((favorite) => (
          <option key={favorite.id} value={favorite.id}>
            {favorite.name}
          </option>
        ))}
      </select>
    </div>
  );
}
