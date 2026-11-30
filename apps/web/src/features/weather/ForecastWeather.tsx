import { DailyForecastSchema, HourlyForecastSchema, type GeoPoint } from '@zenith/core';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { DailyForecastList } from './DailyForecastList.tsx';
import { HourlyForecastList } from './HourlyForecastList.tsx';
import { useWeatherReading } from './useWeatherReading.ts';
import { WeatherSection } from './WeatherSection.tsx';

const hourlySchema = z.array(HourlyForecastSchema);
const dailySchema = z.array(DailyForecastSchema);
const parseHourly = (data: unknown) => hourlySchema.parse(data);
const parseDaily = (data: unknown) => dailySchema.parse(data);

export function HourlyWeather({ location }: { location: GeoPoint }) {
  const { t } = useTranslation();
  const state = useWeatherReading('hourly', location, parseHourly);
  return (
    <WeatherSection title={t('weather.hourly.title')} state={state}>
      {(hours) => <HourlyForecastList hours={hours} />}
    </WeatherSection>
  );
}

export function DailyWeather({ location }: { location: GeoPoint }) {
  const { t } = useTranslation();
  const state = useWeatherReading('daily', location, parseDaily);
  return (
    <WeatherSection title={t('weather.daily.title')} state={state}>
      {(days) => <DailyForecastList days={days} />}
    </WeatherSection>
  );
}
