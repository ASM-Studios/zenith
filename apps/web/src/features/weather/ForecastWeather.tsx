import { DailyForecastSchema, type GeoPoint } from '@zenith/core';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { DailyForecastList } from './DailyForecastList.tsx';
import { HourlyForecastList } from './HourlyForecastList.tsx';
import { parseHourly } from './parse-hourly.ts';
import { ReadingSection } from './ReadingSection.tsx';
import { useLocationTimeZone } from './useLocationTimeZone.ts';

const dailySchema = z.array(DailyForecastSchema);
const parseDaily = (data: unknown) => dailySchema.parse(data);

export function HourlyWeather({ location }: { location: GeoPoint }) {
  const { t } = useTranslation();
  const timeZone = useLocationTimeZone(location);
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
