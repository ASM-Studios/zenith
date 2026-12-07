import type { ConstellationVisibility, ObservingNight } from '@zenith/core';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { formatAltitude, formatClock } from '../ephemeris/ephemeris-format.ts';
import { constellationName } from './constellation-name.ts';

type Props = {
  night: ObservingNight | null;
  visibilities: readonly ConstellationVisibility[];
  timeZone: string;
  highlighted: string | null;
  onToggle: (constellation: string) => void;
  hovered: string | null;
  onHover: (constellation: string | null) => void;
};

export function ConstellationList({ night, visibilities, timeZone, highlighted, onToggle, hovered, onHover }: Props) {
  const { t, i18n } = useTranslation();
  const titleId = useId();
  const clock = (instant: Date) => formatClock(instant, i18n.language, timeZone);

  return (
    <section className="weather-section sky-constellations" aria-labelledby={titleId}>
      <h2 id={titleId}>{t('sky.constellations.title')}</h2>
      {night === null ? (
        <p>{t('sky.constellations.noNight')}</p>
      ) : (
        <>
          <p>{t('sky.constellations.night', { from: clock(night.from), to: clock(night.to) })}</p>
          {visibilities.length === 0 ? (
            <p>{t('sky.constellations.none')}</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th scope="col">{t('sky.constellations.name')}</th>
                  <th scope="col">{t('sky.constellations.window')}</th>
                  <th scope="col">{t('sky.constellations.bestTime')}</th>
                  <th scope="col">{t('sky.constellations.direction')}</th>
                  <th scope="col">{t('sky.constellations.altitude')}</th>
                </tr>
              </thead>
              <tbody>
                {visibilities.map(({ constellation, window, bestTime, direction, altitude }) => {
                  const name = constellationName(t, constellation);
                  return (
                    <tr
                      key={constellation}
                      className={hovered === constellation ? 'sky-constellations__row--hovered' : undefined}
                      onPointerEnter={() => onHover(constellation)}
                      onPointerLeave={() => onHover(null)}
                    >
                      <th scope="row">
                        <button
                          type="button"
                          aria-pressed={highlighted === constellation}
                          aria-label={t('sky.constellations.highlight', { name })}
                          onClick={() => onToggle(constellation)}
                        >
                          {name}
                        </button>
                      </th>
                      <td>{t('sky.constellations.range', { from: clock(window.from), to: clock(window.to) })}</td>
                      <td>{clock(bestTime)}</td>
                      <td>{t(`weather.compass.${direction}`)}</td>
                      <td>{formatAltitude(altitude, i18n.language)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  );
}
