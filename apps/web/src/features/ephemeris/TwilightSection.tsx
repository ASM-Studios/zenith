import { TWILIGHT_ALTITUDE, type Twilight } from '@zenith/core';
import { useTranslation } from 'react-i18next';
import { formatClock, formatClockList } from './ephemeris-format.ts';
import { EphemerisFact, EphemerisFacts, EphemerisSection } from './EphemerisSection.tsx';
import type { SkyDay } from './sky-day.ts';

const KINDS: readonly Twilight[] = ['civil', 'nautical', 'astronomical'];

type Props = { sky: SkyDay; timeZone: string };

function nightText(sky: SkyDay, language: string, timeZone: string, t: ReturnType<typeof useTranslation>['t']) {
  if (!sky.night)
    return t(sky.nightPresence === 'crossing' ? 'ephemeris.none' : `ephemeris.night.${sky.nightPresence}`);
  const start = formatClock(sky.night.start, language, timeZone);
  if (!sky.night.end) return t('ephemeris.night.open', { start });
  return t('ephemeris.night.range', { start, end: formatClock(sky.night.end, language, timeZone) });
}

export function TwilightSection({ sky, timeZone }: Props) {
  const { t, i18n } = useTranslation();
  const none = t('ephemeris.none');
  return (
    <EphemerisSection title={t('ephemeris.twilights.title')}>
      {KINDS.map((kind) => {
        const day = sky.twilights[kind];
        const degrees = Math.abs(TWILIGHT_ALTITUDE[kind]);
        return (
          <div key={kind} className="ephemeris-twilight">
            <h4>{t(`ephemeris.twilights.${kind}`)}</h4>
            {day.presence === 'crossing' ? (
              <EphemerisFacts>
                <EphemerisFact
                  label={t('ephemeris.twilights.dawn')}
                  value={formatClockList(day.dawns, i18n.language, timeZone) ?? none}
                />
                <EphemerisFact
                  label={t('ephemeris.twilights.dusk')}
                  value={formatClockList(day.dusks, i18n.language, timeZone) ?? none}
                />
              </EphemerisFacts>
            ) : (
              <p>{t(`ephemeris.twilights.${day.presence}`, { degrees })}</p>
            )}
          </div>
        );
      })}
      <div className="ephemeris-twilight">
        <h4>{t('ephemeris.night.title')}</h4>
        <p>{nightText(sky, i18n.language, timeZone, t)}</p>
      </div>
    </EphemerisSection>
  );
}
