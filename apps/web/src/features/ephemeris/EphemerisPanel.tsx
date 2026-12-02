import type { GeoPoint } from '@zenith/core';
import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BodyTimesSection } from './BodyTimesSection.tsx';
import { placeTimeZone } from './place-time-zone.ts';
import { PositionSection } from './PositionSection.tsx';
import { skyDay } from './sky-day.ts';
import { TwilightSection } from './TwilightSection.tsx';
import { localDay } from './zoned-day.ts';

type Props = { location: GeoPoint; now: Date };

export function EphemerisPanel({ location, now }: Props) {
  const { t } = useTranslation();
  const inputId = useId();
  const [chosenDay, setChosenDay] = useState<string | null>(null);
  const { latitude, longitude } = location;
  const timeZone = useMemo(() => placeTimeZone({ latitude, longitude }), [latitude, longitude]);
  const day = chosenDay ?? localDay(now, timeZone);
  const minute = Math.floor(now.getTime() / 60_000);
  const sky = useMemo(
    () => skyDay({ latitude, longitude }, day, timeZone, new Date(minute * 60_000)),
    [latitude, longitude, day, timeZone, minute],
  );
  return (
    <div className="ephemeris-panel">
      <div className="weather-section__header">
        <h2>{t('ephemeris.title')}</h2>
        <label htmlFor={inputId}>
          {t('ephemeris.day')}
          <input
            id={inputId}
            type="date"
            value={day}
            onChange={(event) => event.target.value && setChosenDay(event.target.value)}
          />
        </label>
      </div>
      <p className="weather-updated">{t('ephemeris.timeZone', { zone: timeZone })}</p>
      <PositionSection sky={sky} timeZone={timeZone} />
      <BodyTimesSection body="sun" day={sky.sun} timeZone={timeZone} />
      <BodyTimesSection body="moon" day={sky.moon} timeZone={timeZone} />
      <TwilightSection sky={sky} timeZone={timeZone} />
    </div>
  );
}
