import { dataSources, softwareLibraries } from '@zenith/core';
import { useTranslation } from 'react-i18next';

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
              {source.licenseUrl ? (
                <a href={source.licenseUrl} rel="noreferrer">
                  {source.license}
                </a>
              ) : (
                source.license
              )}
            </dd>
            <dt>{t('sources.attribution')}</dt>
            <dd lang="en">{source.attribution}</dd>
          </dl>
          {source.notices?.map((notice) => (
            <p key={notice} lang="en">
              {notice}
            </p>
          ))}
        </section>
      ))}
      <section>
        <h2>{t('sources.software')}</h2>
        <ul lang="en">
          {softwareLibraries.map((library) => (
            <li key={library.name}>
              <a href={library.url} rel="noreferrer">
                {library.name}
              </a>
              {` (${library.license}): ${library.use}`}
            </li>
          ))}
        </ul>
        <p>{t('sources.softwareNote')}</p>
      </section>
    </article>
  );
}
