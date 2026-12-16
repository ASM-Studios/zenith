import { formatAltitude, formatClock, formatClockList, formatIllumination, TWILIGHT_ALTITUDE } from '@zenith/core';
import type { BodyDay, Presence, SkyDay, Twilight, TwilightDay } from '@zenith/core';
import { moonPhaseLabel } from './moon-phase-label.ts';

export type EphemerisRow = { label: string; value: string };
export type EphemerisSection = { title: string; rows: EphemerisRow[] };

const language = 'en';
const none = 'None this day';

const twilightKinds: { kind: Twilight; title: string }[] = [
  { kind: 'civil', title: 'Civil twilight' },
  { kind: 'nautical', title: 'Nautical twilight' },
  { kind: 'astronomical', title: 'Astronomical twilight' },
];

const times = (instants: readonly Date[], timeZone: string): string =>
  formatClockList(instants, language, timeZone) ?? none;

type PresenceTexts = { above: EphemerisRow; below: EphemerisRow };

const presenceRows = (presence: Presence, texts: PresenceTexts, crossing: () => EphemerisRow[]): EphemerisRow[] => {
  if (presence === 'above') return [texts.above];
  if (presence === 'below') return [texts.below];
  return crossing();
};

const sunRows = (day: BodyDay, timeZone: string): EphemerisRow[] =>
  presenceRows(
    day.presence,
    {
      above: { label: 'Polar day', value: 'The Sun stays above the horizon all day.' },
      below: { label: 'Polar night', value: 'The Sun stays below the horizon all day.' },
    },
    () => [
      { label: 'Sunrise', value: times(day.rises, timeZone) },
      { label: 'Sunset', value: times(day.sets, timeZone) },
    ],
  );

const moonRows = (day: BodyDay, timeZone: string): EphemerisRow[] =>
  presenceRows(
    day.presence,
    {
      above: { label: 'Moon', value: 'The Moon stays above the horizon all day.' },
      below: { label: 'Moon', value: 'The Moon stays below the horizon all day.' },
    },
    () => [
      { label: 'Moonrise', value: times(day.rises, timeZone) },
      { label: 'Moonset', value: times(day.sets, timeZone) },
    ],
  );

const twilightRows = (kind: Twilight, day: TwilightDay, timeZone: string): EphemerisRow[] => {
  const limit = `${TWILIGHT_ALTITUDE[kind]}°`;
  return presenceRows(
    day.presence,
    {
      above: { label: 'Sun', value: `Stays above ${limit} all day.` },
      below: { label: 'Sun', value: `Stays below ${limit} all day.` },
    },
    () => [
      { label: 'Dawn', value: times(day.dawns, timeZone) },
      { label: 'Dusk', value: times(day.dusks, timeZone) },
    ],
  );
};

const nightValue = (sky: SkyDay, timeZone: string): string => {
  if (sky.night === null) {
    const limit = `${TWILIGHT_ALTITUDE.astronomical}°`;
    if (sky.nightPresence === 'above') return `No dark night: the Sun stays above ${limit} all day.`;
    if (sky.nightPresence === 'below') return `Dark all day: the Sun stays below ${limit}.`;
    return none;
  }
  const start = formatClock(sky.night.start, language, timeZone);
  if (sky.night.end === null) return `From ${start}`;
  return `From ${start} to ${formatClock(sky.night.end, language, timeZone)}`;
};

export const ephemerisSections = (sky: SkyDay, timeZone: string): EphemerisSection[] => [
  { title: 'Sun', rows: sunRows(sky.sun, timeZone) },
  { title: 'Moon', rows: moonRows(sky.moon, timeZone) },
  ...twilightKinds.map(({ kind, title }) => ({ title, rows: twilightRows(kind, sky.twilights[kind], timeZone) })),
  { title: 'Dark night', rows: [{ label: 'Night', value: nightValue(sky, timeZone) }] },
  {
    title: `At ${formatClock(sky.reference, language, timeZone)}`,
    rows: [
      { label: 'Moon phase', value: moonPhaseLabel(sky.moonPhase) },
      { label: 'Moon illumination', value: formatIllumination(sky.moonFraction, language) },
      { label: 'Sun altitude', value: formatAltitude(sky.sunAltitude, language) },
      { label: 'Moon altitude', value: formatAltitude(sky.moonAltitude, language) },
    ],
  },
];
