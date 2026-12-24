import type { GeoPoint } from '@zenith/core';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ComparisonPanel } from './ComparisonPanel.tsx';

export function SourceComparison({ location, now }: { location: GeoPoint; now: Date }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);
  const titleId = useId();
  const panelId = useId();
  const toggle = () => {
    setRequested(true);
    setOpen(!open);
  };
  return (
    <section className="weather-section" aria-labelledby={titleId}>
      <div className="weather-section__header">
        <h2 id={titleId}>{t('weather.comparison.title')}</h2>
        <button
          type="button"
          className="button button--secondary"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          {open ? t('weather.comparison.hide') : t('weather.comparison.show')}
        </button>
      </div>
      <div id={panelId} className="comparison" hidden={!open}>
        {requested && <ComparisonPanel location={location} now={now} />}
      </div>
    </section>
  );
}
