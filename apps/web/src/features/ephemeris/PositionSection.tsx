import { useTranslation } from 'react-i18next';
import { formatAltitude, formatClock, formatIllumination } from './ephemeris-format.ts';
import { EphemerisFact, EphemerisFacts, EphemerisSection } from './EphemerisSection.tsx';
import type { SkyDay } from './sky-day.ts';

type Props = { sky: SkyDay; timeZone: string };

export function PositionSection({ sky, timeZone }: Props) {
  const { t, i18n } = useTranslation();
  const time = formatClock(sky.reference, i18n.language, timeZone);
  return (
    <EphemerisSection title={t('ephemeris.position.title', { time })}>
      <EphemerisFacts>
        <EphemerisFact label={t('ephemeris.position.sun')} value={formatAltitude(sky.sunAltitude, i18n.language)} />
        <EphemerisFact label={t('ephemeris.position.moon')} value={formatAltitude(sky.moonAltitude, i18n.language)} />
        <EphemerisFact label={t('ephemeris.moon.phase')} value={t(`ephemeris.phases.${sky.moonPhase}`)} />
        <EphemerisFact
          label={t('ephemeris.moon.illumination')}
          value={formatIllumination(sky.moonFraction, i18n.language)}
        />
      </EphemerisFacts>
    </EphemerisSection>
  );
}
