import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { formatTime } from '../weather/weather-format.ts';
import { AuroraLegend } from './AuroraLegend.tsx';
import { FlaresPanel } from './FlaresPanel.tsx';
import { HourlyAuroraSection } from './HourlyAuroraSection.tsx';
import { HemisphericPowerPanel } from './HemisphericPowerPanel.tsx';
import { KpPanel } from './KpPanel.tsx';
import { SolarWindPanel } from './SolarWindPanel.tsx';
import { auroraTexture } from './aurora-texture.ts';
import { EarthGlobe } from './EarthGlobe.tsx';
import { useAuroraOval } from './useAuroraOval.ts';

export function SpaceWeatherPage() {
  const { t, i18n } = useTranslation();
  const aurora = useAuroraOval();
  const oval = aurora.kind === 'ready' ? aurora.data : null;
  const overlay = useMemo(() => (oval ? auroraTexture(oval.points) : null), [oval]);
  const label = oval
    ? t('space.globe.labelWithAurora', { time: formatTime(oval.forecastTime, i18n.language) })
    : undefined;

  return (
    <div className="weather-page space-page">
      <h1>{t('space.title')}</h1>
      <EarthGlobe overlay={overlay} label={label} />
      <p className="weather-attribution">{t('space.globe.credit')}</p>
      <AuroraLegend state={aurora} />
      <HourlyAuroraSection />
      <KpPanel />
      <SolarWindPanel />
      <FlaresPanel />
      <HemisphericPowerPanel />
    </div>
  );
}
