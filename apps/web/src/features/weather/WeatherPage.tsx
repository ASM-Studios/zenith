import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { EphemerisPanel } from '../ephemeris/EphemerisPanel.tsx';
import { useCurrentTime } from '../ephemeris/useCurrentTime.ts';
import { FavoritePicker } from '../locations/FavoritePicker.tsx';
import { useFavorites } from '../locations/useFavorites.ts';
import { CurrentWeather } from './CurrentWeather.tsx';
import { DailyWeather, HourlyWeather } from './ForecastWeather.tsx';
import { SourceComparison } from './SourceComparison.tsx';
import { weatherLocation } from './weather-location.ts';

export function WeatherPage() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const { favorites, ready } = useFavorites();
  const location = weatherLocation(params, favorites);
  const now = useCurrentTime();

  if (!location) {
    return ready ? (
      <div className="weather-page">
        <h1>{t('nav.weather')}</h1>
        <p>{t('weather.noLocation')}</p>
        <Link to={`/${i18n.language}/locations`}>{t('weather.goToLocations')}</Link>
      </div>
    ) : null;
  }

  const { latitude, longitude } = location;
  const name = location.name ?? t('locations.coordinates', { latitude, longitude });
  return (
    <div className="weather-page">
      <h1>{t('weather.title', { name })}</h1>
      <FavoritePicker favorites={favorites} location={location} />
      <CurrentWeather location={location} />
      <HourlyWeather location={location} />
      <SourceComparison key={`${latitude},${longitude}`} location={location} now={now} />
      <DailyWeather location={location} />
      <EphemerisPanel location={location} now={now} />
    </div>
  );
}
