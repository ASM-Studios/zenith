import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export function SiteFooter() {
  const { t, i18n } = useTranslation();
  return (
    <footer className="site-footer">
      <nav className="site-footer__nav" aria-label={t('footer.label')}>
        <Link to={`/${i18n.language}/legal`}>{t('footer.legal')}</Link>
        <Link to={`/${i18n.language}/privacy`}>{t('footer.privacy')}</Link>
        <Link to={`/${i18n.language}/sources`}>{t('footer.sources')}</Link>
      </nav>
      <p className="site-footer__attribution">{t('footer.attribution')}</p>
    </footer>
  );
}
