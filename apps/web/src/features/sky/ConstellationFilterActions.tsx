import { useTranslation } from 'react-i18next';

type Props = {
  onShowAll: () => void;
  onHideAll: () => void;
};

export function ConstellationFilterActions({ onShowAll, onHideAll }: Props) {
  const { t } = useTranslation();

  return (
    <div className="sky-constellations__filter">
      <button type="button" onClick={onShowAll}>
        {t('sky.constellations.showAll')}
      </button>
      <button type="button" onClick={onHideAll}>
        {t('sky.constellations.hideAll')}
      </button>
    </div>
  );
}
