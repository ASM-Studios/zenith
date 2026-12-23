import { DailyForecastSchema, HourlyForecastSchema, type GeoPoint, timeZoneAt } from '@zenith/core';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { DailyForecastList } from './DailyForecastList.tsx';
import { HourlyForecastList } from './HourlyForecastList.tsx';
import { ReadingSection } from './ReadingSection.tsx';

const hourlySchema = z.array(HourlyForecastSchema);
const dailySchema = z.array(DailyForecastSchema);
const parseHourly = (data: unknown) => hourlySchema.parse(data);
const parseDaily = (data: unknown) => dailySchema.parse(data);

export function HourlyWeather({ location }: { location: GeoPoint }) {
  const { t } = useTranslation();
  const { latitude, longitude } = location;
  const timeZone = useMemo(() => timeZoneAt({ latitude, longitude }), [latitude, longitude]);
  return (
    <ReadingSection dataType="hourly" location={location} title={t('weather.hourly.title')} parse={parseHourly}>
      {(hours) => <HourlyForecastList hours={hours} timeZone={timeZone} />}
    </ReadingSection>
  );
}

export function DailyWeather({ location }: { location: GeoPoint }) {
  const { t } = useTranslation();
  return (
    <ReadingSection dataType="daily" location={location} title={t('weather.daily.title')} parse={parseDaily}>
      {(days) => <DailyForecastList days={days} />}
    </ReadingSection>
  );
}
