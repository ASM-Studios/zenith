import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export function LegalFact({ label, value, children }: { label: string; value?: string; children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <>
      <dt>{label}</dt>
      <dd>{value ? (children ?? value) : t('legalNotice.missing')}</dd>
    </>
  );
}
