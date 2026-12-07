import { type GeoPoint, observingNight, skyMap, visibleConstellations } from '@zenith/core';
import { useMemo, useState } from 'react';
import { placeTimeZone } from '../ephemeris/place-time-zone.ts';
import { ConstellationList } from './ConstellationList.tsx';
import { linesByConstellation } from './constellation-lines.ts';
import { selectConstellation } from './constellation-selection.ts';
import { hideAll, noneHidden, toggleHidden } from './hidden-constellations.ts';
import { SkyMap } from './SkyMap.tsx';
import { SkyMapLegend } from './SkyMapLegend.tsx';
import { SkyTimeControl } from './SkyTimeControl.tsx';

const MAGNITUDE_LIMIT = 5;

type Props = { location: GeoPoint; now: Date };

export function SkyView({ location, now }: Props) {
  const [chosen, setChosen] = useState<Date | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(noneHidden);
  const { latitude, longitude } = location;
  const timeZone = useMemo(() => placeTimeZone({ latitude, longitude }), [latitude, longitude]);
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
  const shown = visibilities.some(({ constellation }) => constellation === highlighted) ? highlighted : null;
  const figures = useMemo(() => linesByConstellation(map), [map]);
  const onMap = useMemo(() => new Set(figures.keys()), [figures]);
  const select = (constellation: string) => {
    const selection = selectConstellation({ constellation, highlighted: shown, onMap, visibilities });
    setHighlighted(selection.highlighted);
    if (selection.instant !== undefined) setChosen(selection.instant);
  };
  return (
    <>
      <SkyTimeControl instant={instant} timeZone={timeZone} onChange={setChosen} onNow={() => setChosen(null)} />
      <SkyMap
        map={map}
        figures={figures}
        instant={instant}
        timeZone={timeZone}
        highlighted={shown}
        hovered={hovered}
        dimmed={hidden}
        onHover={setHovered}
        onSelect={select}
      />
      <SkyMapLegend map={map} magnitudeLimit={MAGNITUDE_LIMIT} />
      <ConstellationList
        night={night}
        visibilities={visibilities}
        timeZone={timeZone}
        highlighted={shown}
        onMap={onMap}
        hidden={hidden}
        onToggleHidden={(constellation) => setHidden((current) => toggleHidden(current, constellation))}
        onShowAll={() => setHidden(noneHidden)}
        onHideAll={() => setHidden(hideAll([...visibilities.map(({ constellation }) => constellation), ...onMap]))}
        onSelect={select}
        hovered={hovered}
        onHover={setHovered}
      />
    </>
  );
}
