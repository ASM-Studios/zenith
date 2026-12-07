import { type GeoPoint, skyMap } from '@zenith/core';
import { useMemo, useState } from 'react';
import { placeTimeZone } from '../ephemeris/place-time-zone.ts';
import { SkyMap } from './SkyMap.tsx';
import { SkyMapLegend } from './SkyMapLegend.tsx';
import { SkyTimeControl } from './SkyTimeControl.tsx';

const MAGNITUDE_LIMIT = 5;

type Props = { location: GeoPoint; now: Date };

export function SkyView({ location, now }: Props) {
  const [chosen, setChosen] = useState<Date | null>(null);
  const { latitude, longitude } = location;
  const timeZone = useMemo(() => placeTimeZone({ latitude, longitude }), [latitude, longitude]);
  const time = (chosen ?? now).getTime();
  const instant = useMemo(() => new Date(time), [time]);
  const map = useMemo(
    () => skyMap({ latitude, longitude }, instant, { magnitudeLimit: MAGNITUDE_LIMIT }),
    [latitude, longitude, instant],
  );
  return (
    <>
      <SkyTimeControl instant={instant} timeZone={timeZone} onChange={setChosen} onNow={() => setChosen(null)} />
      <SkyMap map={map} instant={instant} timeZone={timeZone} />
      <SkyMapLegend map={map} magnitudeLimit={MAGNITUDE_LIMIT} />
    </>
  );
}
