import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { CurrentWeather } from '../weather/CurrentWeather.tsx';
import type { WeatherLocation } from '../weather/weather-location.ts';

export function PlaceSummary({ location }: { location: WeatherLocation | null }) {
  const { t, i18n } = useTranslation();
  if (!location) {
    return (
      <section className="weather-section">
        <p>{t('map.noLocation')}</p>
        <Link to={`/${i18n.language}/locations`}>{t('weather.goToLocations')}</Link>
      </section>
    );
  }
  return <CurrentWeather location={location} />;
}
