import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { useFavorites } from '../locations/useFavorites.ts';
import { weatherLocation } from '../weather/weather-location.ts';
import { HourlyAuroraChart } from './HourlyAuroraChart.tsx';

export function HourlyAuroraSection() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const { favorites, ready } = useFavorites();
  const location = weatherLocation(params, favorites);

  if (location) {
    return <HourlyAuroraChart key={`${location.latitude},${location.longitude}`} location={location} />;
  }
  return ready ? (
    <section className="weather-section">
      <h2>{t('space.indicator.title')}</h2>
      <p>{t('space.indicator.noLocation')}</p>
      <Link to={`/${i18n.language}/locations`}>{t('weather.goToLocations')}</Link>
    </section>
  ) : null;
}
