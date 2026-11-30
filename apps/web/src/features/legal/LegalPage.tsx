import { useTranslation } from 'react-i18next';
import { LegalFact } from './LegalFact.tsx';
import { legalIdentity } from './legal-identity.ts';

export function LegalPage() {
  const { t } = useTranslation();
  const identity = legalIdentity();
  return (
    <article className="legal-page">
      <h1>{t('legalNotice.title')}</h1>
      <p>{t('legalNotice.intro')}</p>
      <section>
        <h2>{t('legalNotice.publisher.title')}</h2>
        <dl className="legal-page__facts">
          <LegalFact label={t('legalNotice.publisher.name')} value={identity.publisherName} />
          <LegalFact label={t('legalNotice.publisher.status')} value={identity.publisherStatus} />
          <LegalFact label={t('legalNotice.publisher.address')} value={identity.publisherAddress} />
        </dl>
      </section>
      <section>
        <h2>{t('legalNotice.director.title')}</h2>
        <dl className="legal-page__facts">
          <LegalFact label={t('legalNotice.director.name')} value={identity.director} />
        </dl>
      </section>
      <section>
        <h2>{t('legalNotice.contact.title')}</h2>
        <dl className="legal-page__facts">
          <LegalFact label={t('legalNotice.contact.email')} value={identity.contactEmail}>
            <a href={`mailto:${identity.contactEmail}`}>{identity.contactEmail}</a>
          </LegalFact>
        </dl>
      </section>
      <section>
        <h2>{t('legalNotice.host.title')}</h2>
        <dl className="legal-page__facts">
          <LegalFact label={t('legalNotice.host.name')} value={identity.hostName} />
          <LegalFact label={t('legalNotice.host.address')} value={identity.hostAddress} />
        </dl>
      </section>
      <section>
        <h2>{t('legalNotice.license.title')}</h2>
        <p>{t('legalNotice.license.body')}</p>
      </section>
    </article>
  );
}
