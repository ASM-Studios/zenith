import { useTranslation } from 'react-i18next';
import { dataSources } from './data-sources.ts';

export function SourcesPage() {
  const { t } = useTranslation();
  return (
    <article className="legal-page">
      <h1>{t('sources.title')}</h1>
      <p>{t('sources.intro')}</p>
      {dataSources.map((source) => (
        <section key={source.name}>
          <h2>
            <a href={source.url} rel="noreferrer">
              {source.name}
            </a>
          </h2>
          <dl className="legal-page__facts">
            <dt>{t('sources.license')}</dt>
            <dd>
              <a href={source.licenseUrl} rel="noreferrer">
                {source.license}
              </a>
            </dd>
            <dt>{t('sources.attribution')}</dt>
            <dd>{source.attribution}</dd>
          </dl>
        </section>
      ))}
      <p>{t('sources.more')}</p>
    </article>
  );
}
