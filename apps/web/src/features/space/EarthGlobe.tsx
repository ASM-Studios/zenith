import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { OverlayImage } from './globe-scene.ts';
import type { GlobeView } from './globe-view.ts';
import { mountGlobeView } from './globe-view.ts';
import { createWebGlRenderer } from './webgl-renderer.ts';
import { supportsWebGl } from './webgl-support.ts';

export interface EarthGlobeProps {
  overlay?: OverlayImage | null;
  label?: string;
}

export function EarthGlobe({ overlay = null, label }: EarthGlobeProps) {
  const { t } = useTranslation();
  const hintId = useId();
  const [supported] = useState(supportsWebGl);
  const view = useRef<GlobeView | null>(null);
  const latestOverlay = useRef(overlay);

  const mountGlobe = useCallback((container: HTMLDivElement) => {
    const mounted = mountGlobeView(container, createWebGlRenderer);
    if (latestOverlay.current) mounted.setOverlay(latestOverlay.current);
    view.current = mounted;
    return () => {
      mounted.dispose();
      view.current = null;
    };
  }, []);

  useEffect(() => {
    if (latestOverlay.current === overlay) return;
    latestOverlay.current = overlay;
    view.current?.setOverlay(overlay);
  }, [overlay]);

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
        aria-label={label ?? t('space.globe.label')}
        aria-describedby={hintId}
      />
      <p id={hintId} className="earth-globe__hint">
        {t('space.globe.hint')}
      </p>
    </div>
  );
}
