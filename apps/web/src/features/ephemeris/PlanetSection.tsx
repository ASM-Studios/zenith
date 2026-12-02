import { useTranslation } from 'react-i18next';
import { formatAltitude, formatClockList } from './ephemeris-format.ts';
import { EphemerisFact, EphemerisFacts, EphemerisSection } from './EphemerisSection.tsx';
import type { PlanetDay } from './sky-day.ts';

type Props = { planet: PlanetDay; timeZone: string };

export function PlanetSection({ planet, timeZone }: Props) {
  const { t, i18n } = useTranslation();
  const none = t('ephemeris.none');
  return (
    <EphemerisSection title={t(`ephemeris.${planet.body}.title`)}>
      {planet.presence === 'crossing' ? (
        <EphemerisFacts>
          <EphemerisFact
            label={t('ephemeris.planet.rise')}
            value={formatClockList(planet.rises, i18n.language, timeZone) ?? none}
          />
          <EphemerisFact
            label={t('ephemeris.planet.set')}
            value={formatClockList(planet.sets, i18n.language, timeZone) ?? none}
          />
          <EphemerisFact
            label={t('ephemeris.planet.culmination')}
            value={formatClockList(planet.culminations, i18n.language, timeZone) ?? none}
          />
          <EphemerisFact label={t('ephemeris.planet.magnitude')} value={planet.appearance.magnitude.toFixed(1)} />
          <EphemerisFact
            label={t('ephemeris.planet.elongation')}
            value={formatAltitude(planet.appearance.elongation, i18n.language)}
          />
          <EphemerisFact
            label={t('ephemeris.planet.visibility')}
            value={t(`ephemeris.planet.${planet.appearance.visibility}`)}
          />
        </EphemerisFacts>
      ) : (
        <p>{t(`ephemeris.planet.${planet.presence}`)}</p>
      )}
    </EphemerisSection>
  );
}
