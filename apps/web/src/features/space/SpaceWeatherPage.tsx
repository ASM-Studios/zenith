import { useTranslation } from 'react-i18next';
import { EarthGlobe } from './EarthGlobe.tsx';

export function SpaceWeatherPage() {
  const { t } = useTranslation();
  return (
    <div className="weather-page space-page">
      <h1>{t('space.title')}</h1>
      <EarthGlobe />
    </div>
  );
}
