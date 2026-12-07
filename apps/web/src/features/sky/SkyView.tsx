import { type GeoPoint, observingNight, skyMap, visibleConstellations } from '@zenith/core';
import { useMemo, useState } from 'react';
import { placeTimeZone } from '../ephemeris/place-time-zone.ts';
import { ConstellationList } from './ConstellationList.tsx';
import { SkyMap } from './SkyMap.tsx';
import { SkyMapLegend } from './SkyMapLegend.tsx';
import { SkyTimeControl } from './SkyTimeControl.tsx';

const MAGNITUDE_LIMIT = 5;

type Props = { location: GeoPoint; now: Date };

export function SkyView({ location, now }: Props) {
  const [chosen, setChosen] = useState<Date | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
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
  const toggle = (constellation: string) => setHighlighted(shown === constellation ? null : constellation);
  return (
    <>
      <SkyTimeControl instant={instant} timeZone={timeZone} onChange={setChosen} onNow={() => setChosen(null)} />
      <SkyMap
        map={map}
        instant={instant}
        timeZone={timeZone}
        highlighted={shown}
        hovered={hovered}
        onHover={setHovered}
        onSelect={toggle}
      />
      <SkyMapLegend map={map} magnitudeLimit={MAGNITUDE_LIMIT} />
      <ConstellationList
        night={night}
        visibilities={visibilities}
        timeZone={timeZone}
        highlighted={shown}
        onToggle={toggle}
        hovered={hovered}
        onHover={setHovered}
      />
    </>
  );
}
