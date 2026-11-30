import { useTranslation } from 'react-i18next';
import { fetchAccountExport } from '../../api/account.ts';
import { AuthError } from '../auth/AuthError.tsx';
import { useAuthAction } from '../auth/useAuthAction.ts';
import { useSession } from '../auth/useSession.ts';
import { saveJsonFile } from './save-json-file.ts';

export function ExportDataSection() {
  const { t } = useTranslation();
  const action = useAuthAction();
  const { user } = useSession();

  function download() {
    void action.run(async () => saveJsonFile('zenith-account.json', await fetchAccountExport()));
  }

  return (
    <section className="settings-section">
      <h2 className="settings-section__title">{t('settings.export.title')}</h2>
      <p className="settings-section__text">{t('settings.export.description')}</p>
      {user?.emailVerified ? (
        <div className="settings-actions">
          <button
            className="button button--secondary"
            type="button"
            onClick={download}
            disabled={action.state.status === 'pending'}
          >
            {t('settings.export.download')}
          </button>
          <AuthError state={action.state} />
        </div>
      ) : (
        <p className="settings-section__text">{t('settings.export.unverified')}</p>
      )}
    </section>
  );
}
