import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { FavoritePicker } from '../locations/FavoritePicker.tsx';
import { useFavorites } from '../locations/useFavorites.ts';
import { weatherLocation } from '../weather/weather-location.ts';
import { PlaceSummary } from './PlaceSummary.tsx';
import { WeatherMap } from './WeatherMap.tsx';

export function MapPage() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const { favorites, ready } = useFavorites();
  const location = weatherLocation(params, favorites);
  const [healthy, setHealthy] = useState(true);

  if (!location && !ready) {
    return null;
  }

  const name = location && (location.name ?? t('locations.coordinates', location));

  return (
    <div className="weather-page">
      <h1>{name === null ? t('map.title') : t('map.titleAround', { name })}</h1>
      {location && <FavoritePicker favorites={favorites} location={location} />}
      {!healthy && (
        <p className="weather-unavailable" role="alert">
          {t('map.baseUnavailable')}
        </p>
      )}
      <WeatherMap latitude={location?.latitude ?? null} longitude={location?.longitude ?? null} onHealth={setHealthy} />
      <p className="weather-map__note">
        {t('map.privacy')} <Link to={`/${i18n.language}/privacy`}>{t('map.privacyLink')}</Link>
      </p>
      <PlaceSummary location={location} />
    </div>
  );
}
