import { useTranslation } from 'react-i18next';

export function LegalPage() {
  const { t } = useTranslation();
  return (
    <article className="legal-page">
      <h1>{t('legalNotice.title')}</h1>
      <section>
        <h2>{t('legalNotice.publisher.title')}</h2>
        <p>{t('legalNotice.publisher.body')}</p>
      </section>
      <section>
        <h2>{t('legalNotice.director.title')}</h2>
        <p>{t('legalNotice.director.body')}</p>
      </section>
      <section>
        <h2>{t('legalNotice.contact.title')}</h2>
        <p>{t('legalNotice.contact.body')}</p>
      </section>
      <section>
        <h2>{t('legalNotice.host.title')}</h2>
        <p>{t('legalNotice.host.body')}</p>
      </section>
      <section>
        <h2>{t('legalNotice.license.title')}</h2>
        <p>{t('legalNotice.license.body')}</p>
      </section>
    </article>
  );
}
