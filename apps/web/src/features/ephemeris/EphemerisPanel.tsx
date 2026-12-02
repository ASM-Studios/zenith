import type { GeoPoint, Planet } from '@zenith/core';
import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { altitudeCurve } from './altitude-curve.ts';
import { BodyTimesSection } from './BodyTimesSection.tsx';
import { EphemerisControls } from './EphemerisControls.tsx';
import { PlanetSection } from './PlanetSection.tsx';
import { placeTimeZone } from './place-time-zone.ts';
import { PositionSection } from './PositionSection.tsx';
import { skyOver } from './sky-day.ts';
import { skyWindow, type WindowMode } from './sky-window.ts';
import { SkyChart } from './SkyChart.tsx';
import { TwilightSection } from './TwilightSection.tsx';
import { localDay } from './zoned-day.ts';

type Props = { location: GeoPoint; now: Date };

export function EphemerisPanel({ location, now }: Props) {
  const { t } = useTranslation();
  const titleId = useId();
  const [mode, setMode] = useState<WindowMode>('fixed');
  const [chosenDay, setChosenDay] = useState<string | null>(null);
  const [planet, setPlanet] = useState<Planet>('venus');
  const { latitude, longitude } = location;
  const timeZone = useMemo(() => placeTimeZone({ latitude, longitude }), [latitude, longitude]);
  const day = chosenDay ?? localDay(now, timeZone);
  const minute = Math.floor(now.getTime() / 60_000);
  const view = useMemo(() => {
    const position = { latitude, longitude };
    const window = skyWindow(mode, day, timeZone, new Date(minute * 60_000));
    const curves = {
      sun: altitudeCurve('sun', position, window.from, window.to),
      moon: altitudeCurve('moon', position, window.from, window.to),
      planet: { body: planet, points: altitudeCurve(planet, position, window.from, window.to) },
    };
    return { window, curves, sky: skyOver(position, window, planet) };
  }, [latitude, longitude, mode, day, timeZone, minute, planet]);
  return (
    <section className="weather-section ephemeris-card" aria-labelledby={titleId}>
      <div className="weather-section__header">
        <h2 id={titleId}>{t('ephemeris.title')}</h2>
        <EphemerisControls
          mode={mode}
          onMode={setMode}
          day={day}
          onDay={setChosenDay}
          planet={planet}
          onPlanet={setPlanet}
        />
      </div>
      <p className="weather-updated">{t('ephemeris.timeZone', { zone: timeZone })}</p>
      <SkyChart sky={view.sky} window={view.window} mode={mode} curves={view.curves} timeZone={timeZone} now={now} />
      <div className="ephemeris-summary">
        <PositionSection sky={view.sky} timeZone={timeZone} />
        <BodyTimesSection body="sun" day={view.sky.sun} timeZone={timeZone} />
        <BodyTimesSection body="moon" day={view.sky.moon} timeZone={timeZone} />
        <PlanetSection planet={view.sky.planet} timeZone={timeZone} />
        <TwilightSection sky={view.sky} timeZone={timeZone} />
      </div>
    </section>
  );
}
