import { CurrentConditionsSchema, type GeoPoint } from '@zenith/core';
import { useTranslation } from 'react-i18next';
import { CurrentConditionsCard } from './CurrentConditionsCard.tsx';
import { ReadingSection } from './ReadingSection.tsx';

const parseCurrent = (data: unknown) => CurrentConditionsSchema.parse(data);

export function CurrentWeather({ location }: { location: GeoPoint }) {
  const { t } = useTranslation();
  return (
    <ReadingSection dataType="current" location={location} title={t('weather.current.title')} parse={parseCurrent}>
      {(conditions) => <CurrentConditionsCard conditions={conditions} />}
    </ReadingSection>
  );
}
