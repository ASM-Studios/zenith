import { useTranslation } from 'react-i18next';
import type { ProviderAttribution } from '@zenith/core';

type Props = { attribution: ProviderAttribution };

export function SourceAttribution({ attribution }: Props) {
  const { t } = useTranslation();
  return (
    <p className="weather-attribution">
      {t('weather.source')}{' '}
      <a href={attribution.url} rel="noreferrer">
        {attribution.name}
      </a>{' '}
      <a href={attribution.licenceUrl} rel="noreferrer">
        {attribution.licence}
      </a>
    </p>
  );
}
