import type { ConstellationVisibility, ObservingNight } from '@zenith/core';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { formatClock } from '../ephemeris/ephemeris-format.ts';
import { ConstellationFilterActions } from './ConstellationFilterActions.tsx';
import { ConstellationRow } from './ConstellationRow.tsx';

type Props = {
  night: ObservingNight | null;
  visibilities: readonly ConstellationVisibility[];
  timeZone: string;
  highlighted: string | null;
  hovered: string | null;
  onMap: ReadonlySet<string>;
  hidden: ReadonlySet<string>;
  onToggleHidden: (constellation: string) => void;
  onShowAll: () => void;
  onHideAll: () => void;
  onSelect: (constellation: string) => void;
  onHover: (constellation: string | null) => void;
};

export function ConstellationList({
  night,
  visibilities,
  timeZone,
  highlighted,
  hovered,
  onMap,
  hidden,
  onToggleHidden,
  onShowAll,
  onHideAll,
  onSelect,
  onHover,
}: Props) {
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
            <>
              <ConstellationFilterActions onShowAll={onShowAll} onHideAll={onHideAll} />
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t('sky.constellations.onMap')}</th>
                    <th scope="col">{t('sky.constellations.name')}</th>
                    <th scope="col">{t('sky.constellations.window')}</th>
                    <th scope="col">{t('sky.constellations.bestTime')}</th>
                    <th scope="col">{t('sky.constellations.direction')}</th>
                    <th scope="col">{t('sky.constellations.altitude')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibilities.map((visibility) => (
                    <ConstellationRow
                      key={visibility.constellation}
                      visibility={visibility}
                      timeZone={timeZone}
                      highlighted={highlighted === visibility.constellation}
                      hovered={hovered === visibility.constellation}
                      onMap={onMap.has(visibility.constellation)}
                      drawn={!hidden.has(visibility.constellation)}
                      onToggleHidden={onToggleHidden}
                      onSelect={onSelect}
                      onHover={onHover}
                    />
                  ))}
                </tbody>
              </table>
            </>
          )}
        </>
      )}
    </section>
  );
}
