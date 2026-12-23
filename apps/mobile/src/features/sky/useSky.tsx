import {
  hideConstellations,
  linesByConstellation,
  noHiddenConstellations,
  observingNight,
  selectConstellation,
  skyMap,
  timeZoneAt,
  toggleHiddenConstellation,
  visibleConstellations,
} from '@zenith/core';
import type { GeoPoint } from '@zenith/core';
import { useCallback, useMemo, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useNow } from '../../time/useNow.tsx';
import { jumpAnnouncement } from './constellation-rows.ts';

export const MAGNITUDE_LIMIT = 5;

export function useSky({ latitude, longitude }: GeoPoint) {
  const now = useNow();
  const [chosen, setChosen] = useState<Date | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(noHiddenConstellations);
  const timeZone = useMemo(() => timeZoneAt({ latitude, longitude }), [latitude, longitude]);
  const time = (chosen ?? now).getTime();
  const instant = useMemo(() => new Date(time), [time]);
  const map = useMemo(
    () => skyMap({ latitude, longitude }, instant, { magnitudeLimit: MAGNITUDE_LIMIT }),
    [latitude, longitude, instant],
  );
  const night = useMemo(() => observingNight({ latitude, longitude }, instant), [latitude, longitude, instant]);
  const nightFrom = night?.from.getTime();
  const nightTo = night?.to.getTime();
  const visibilities = useMemo(
    () =>
      nightFrom === undefined || nightTo === undefined
        ? []
        : visibleConstellations({ latitude, longitude }, new Date(nightFrom), new Date(nightTo)),
    [latitude, longitude, nightFrom, nightTo],
  );
  const figures = useMemo(() => linesByConstellation(map), [map]);
  const onMap = useMemo(() => new Set(figures.keys()), [figures]);
  const isKnown =
    highlighted !== null &&
    (onMap.has(highlighted) || visibilities.some(({ constellation }) => constellation === highlighted));
  const shown = isKnown ? highlighted : null;

  const select = useCallback(
    (constellation: string) => {
      const selection = selectConstellation({ constellation, highlighted: shown, onMap, visibilities });
      setHighlighted(selection.highlighted);
      if (selection.instant !== undefined) {
        setChosen(selection.instant);
        AccessibilityInfo.announceForAccessibility(jumpAnnouncement(constellation, selection.instant, timeZone));
      }
    },
    [shown, onMap, visibilities, timeZone],
  );
  const toggleHidden = useCallback(
    (constellation: string) => setHidden((current) => toggleHiddenConstellation(current, constellation)),
    [],
  );
  const showAll = () => setHidden(noHiddenConstellations);
  const hideAll = () =>
    setHidden(hideConstellations([...visibilities.map(({ constellation }) => constellation), ...onMap]));
  const goToNow = () => setChosen(null);

  return {
    timeZone,
    instant,
    map,
    night,
    visibilities,
    figures,
    onMap,
    hidden,
    highlighted: shown,
    chooseInstant: setChosen,
    goToNow,
    select,
    toggleHidden,
    showAll,
    hideAll,
  };
}
