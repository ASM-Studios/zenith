import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export function PrivacyPage() {
  const { t, i18n } = useTranslation();
  return (
    <article className="legal-page">
      <h1>{t('privacy.title')}</h1>
      <section>
        <h2>{t('privacy.collected.title')}</h2>
        <ul>
          <li>{t('privacy.collected.account')}</li>
          <li>{t('privacy.collected.sessions')}</li>
          <li>{t('privacy.collected.locations')}</li>
          <li>{t('privacy.collected.preferences')}</li>
          <li>{t('privacy.collected.notifications')}</li>
        </ul>
        <p>{t('privacy.collected.anonymous')}</p>
        <p>{t('privacy.collected.logs')}</p>
      </section>
      <section>
        <h2>{t('privacy.deviceTitle')}</h2>
        <p>{t('privacy.web.position')}</p>
        <p>{t('privacy.web.storage')}</p>
      </section>
      <section>
        <h2>{t('privacy.sharing.title')}</h2>
        <p>{t('privacy.sharing.providers')}</p>
        <p>{t('privacy.web.direct')}</p>
        <p>{t('privacy.sharing.push')}</p>
        <p>{t('privacy.sharing.email')}</p>
      </section>
      <section>
        <h2>{t('privacy.purpose.title')}</h2>
        <p>{t('privacy.purpose.body')}</p>
      </section>
      <section>
        <h2>{t('privacy.retention.title')}</h2>
        <p>{t('privacy.retention.body')}</p>
      </section>
      <section>
        <h2>{t('privacy.rights.title')}</h2>
        <p>{t('privacy.rights.body')}</p>
        <ul>
          <li>{t('privacy.rights.export')}</li>
          <li>{t('privacy.rights.delete')}</li>
        </ul>
        <p>
          <Link to={`/${i18n.language}/settings`}>{t('privacy.rights.settingsLink')}</Link>
        </p>
        <p>{t('privacy.rights.complaint')}</p>
      </section>
      <section>
        <h2>{t('privacy.contact.title')}</h2>
        <p>{t('privacy.contact.body')}</p>
      </section>
    </article>
  );
}
