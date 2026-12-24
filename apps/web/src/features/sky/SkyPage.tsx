import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { useCurrentTime } from '../ephemeris/useCurrentTime.ts';
import { FavoritePicker } from '../locations/FavoritePicker.tsx';
import { useFavorites } from '../locations/useFavorites.ts';
import { weatherLocation } from '../weather/weather-location.ts';
import { SkyView } from './SkyView.tsx';

export function SkyPage() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const { favorites, ready } = useFavorites();
  const location = weatherLocation(params, favorites);
  const now = useCurrentTime();

  if (!location) {
    return ready ? (
      <div className="weather-page">
        <h1>{t('nav.sky')}</h1>
        <p>{t('sky.noLocation')}</p>
        <Link to={`/${i18n.language}/locations`}>{t('weather.goToLocations')}</Link>
      </div>
    ) : null;
  }

  const { latitude, longitude } = location;
  const name = location.name ?? t('locations.coordinates', { latitude, longitude });
  return (
    <div className="weather-page">
      <h1>{t('sky.title', { name })}</h1>
      <FavoritePicker favorites={favorites} location={location} />
      <SkyView location={location} now={now} />
      <p className="weather-attribution">{t('sky.credit')}</p>
    </div>
  );
}
