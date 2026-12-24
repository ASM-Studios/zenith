import { radarLegendStops, type RadarFrame } from '@zenith/core';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { formatTime } from '../weather/weather-format.ts';
import { LayerPanel } from './LayerPanel.tsx';
import type { LayerFeed } from './useLayerFeed.ts';
import type { Playback } from './usePlayback.ts';

function RadarControls({ frames, playback }: { frames: RadarFrame[]; playback: Playback }) {
  const { t, i18n } = useTranslation();
  const sliderId = useId();
  const times = frames.map((frame) => formatTime(frame.time, i18n.language));
  const time = times[playback.index];
  return (
    <div className="map-playback">
      <button className="button button--secondary" type="button" onClick={playback.toggle}>
        {t(playback.playing ? 'map.radar.pause' : 'map.radar.play')}
      </button>
      <label htmlFor={sliderId}>{t('map.radar.time')}</label>
      <input
        id={sliderId}
        type="range"
        min={0}
        max={frames.length - 1}
        step={1}
        value={playback.index}
        aria-valuetext={time}
        onChange={(event) => playback.seek(event.target.valueAsNumber)}
      />
      <span>{time}</span>
    </div>
  );
}

interface RadarPanelProps {
  feed: LayerFeed<RadarFrame[]>;
  healthy: boolean;
  playback: Playback;
}

export function RadarPanel({ feed, healthy, playback }: RadarPanelProps) {
  const { t } = useTranslation();
  return (
    <LayerPanel title={t('map.radar.name')} feed={feed} healthy={healthy}>
      {(frames) => (
        <>
          <RadarControls frames={frames} playback={playback} />
          <ul className="map-panel__legend" aria-label={t('map.radar.scale')}>
            {radarLegendStops.map(({ intensity, color }) => (
              <li key={intensity}>
                <span className="aurora-legend__swatch" aria-hidden="true" style={{ background: color }} />
                {t(`map.radar.stops.${intensity}`)}
              </li>
            ))}
          </ul>
          <p>{t('map.radar.note')}</p>
        </>
      )}
    </LayerPanel>
  );
}
