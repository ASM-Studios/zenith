import { CurrentConditionsSchema, type GeoPoint } from '@zenith/core';
import { useTranslation } from 'react-i18next';
import { CurrentConditionsCard } from './CurrentConditionsCard.tsx';
import { useWeatherReading } from './useWeatherReading.ts';
import { WeatherSection } from './WeatherSection.tsx';

const parseCurrent = (data: unknown) => CurrentConditionsSchema.parse(data);

export function CurrentWeather({ location }: { location: GeoPoint }) {
  const { t } = useTranslation();
  const state = useWeatherReading('current', location, parseCurrent);
  return (
    <WeatherSection title={t('weather.current.title')} state={state}>
      {(conditions) => <CurrentConditionsCard conditions={conditions} />}
    </WeatherSection>
  );
}
