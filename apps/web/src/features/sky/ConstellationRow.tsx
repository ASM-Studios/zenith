import type { ConstellationVisibility } from '@zenith/core';
import { useTranslation } from 'react-i18next';
import { formatAltitude, formatClock } from '../ephemeris/ephemeris-format.ts';
import { constellationName } from './constellation-name.ts';

type Props = {
  visibility: ConstellationVisibility;
  timeZone: string;
  highlighted: boolean;
  hovered: boolean;
  onMap: boolean;
  drawn: boolean;
  onToggleHidden: (constellation: string) => void;
  onSelect: (constellation: string) => void;
  onHover: (constellation: string | null) => void;
};

export function ConstellationRow({
  visibility,
  timeZone,
  highlighted,
  hovered,
  onMap,
  drawn,
  onToggleHidden,
  onSelect,
  onHover,
}: Props) {
  const { t, i18n } = useTranslation();
  const { constellation, window, bestTime, direction, altitude } = visibility;
  const clock = (instant: Date) => formatClock(instant, i18n.language, timeZone);
  const name = constellationName(t, constellation);
  const label = onMap
    ? t('sky.constellations.highlight', { name })
    : t('sky.constellations.jumpTo', { name, time: clock(bestTime) });

  return (
    <tr
      className={hovered ? 'sky-constellations__row--hovered' : undefined}
      onPointerEnter={() => onHover(constellation)}
      onPointerLeave={() => onHover(null)}
    >
      <td>
        <input
          type="checkbox"
          checked={drawn}
          aria-label={t('sky.constellations.showOnMap', { name })}
          onChange={() => onToggleHidden(constellation)}
        />
      </td>
      <th scope="row">
        <button type="button" aria-pressed={highlighted} aria-label={label} onClick={() => onSelect(constellation)}>
          {name}
        </button>
        {onMap && <span className="sky-constellations__now">{t('sky.constellations.visibleNow')}</span>}
      </th>
      <td>{t('sky.constellations.range', { from: clock(window.from), to: clock(window.to) })}</td>
      <td>{clock(bestTime)}</td>
      <td>{t(`weather.compass.${direction}`)}</td>
      <td>{formatAltitude(altitude, i18n.language)}</td>
    </tr>
  );
}
