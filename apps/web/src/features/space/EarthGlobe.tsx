import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mountGlobeView } from './globe-view.ts';
import { createWebGlRenderer } from './webgl-renderer.ts';
import { supportsWebGl } from './webgl-support.ts';

function mountGlobe(container: HTMLDivElement): () => void {
  const view = mountGlobeView(container, createWebGlRenderer);
  return () => view.dispose();
}

export function EarthGlobe() {
  const { t } = useTranslation();
  const hintId = useId();
  const [supported] = useState(supportsWebGl);

  if (!supported) {
    return <p className="earth-globe__fallback">{t('space.globe.unsupported')}</p>;
  }

  return (
    <div className="earth-globe">
      <div
        ref={mountGlobe}
        className="earth-globe__canvas"
        role="group"
        tabIndex={0}
        aria-label={t('space.globe.label')}
        aria-describedby={hintId}
      />
      <p id={hintId} className="earth-globe__hint">
        {t('space.globe.hint')}
      </p>
    </div>
  );
}
