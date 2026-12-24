import { VERSION } from '@zenith/core';
import { useTranslation } from 'react-i18next';

export function HomePage() {
  const { t } = useTranslation();
  return (
    <>
      <h1>{t('home.title')}</h1>
      <p>{t('home.tagline')}</p>
      <p data-testid="core-version">{t('home.coreVersion', { version: VERSION })}</p>
    </>
  );
}
