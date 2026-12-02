import { bodyAltitude, moonIllumination, riseSet, twilights, TWILIGHT_ALTITUDE } from '@zenith/core';
import type { Body, GeoPoint, Twilight } from '@zenith/core';
import { moonPhase, type MoonPhase } from './moon-phase.ts';
import { dayBounds, localMidnight } from './zoned-day.ts';

const HOUR_MS = 3_600_000;

export type Presence = 'crossing' | 'above' | 'below';

export type BodyDay = { rises: Date[]; sets: Date[]; presence: Presence };
export type TwilightDay = { dawns: Date[]; dusks: Date[]; presence: Presence };
export type DarkNight = { start: Date; end: Date | null };

export type SkyDay = {
  sun: BodyDay;
  moon: BodyDay;
  twilights: Record<Twilight, TwilightDay>;
  night: DarkNight | null;
  nightPresence: Presence;
  reference: Date;
  sunAltitude: number;
  moonAltitude: number;
  moonFraction: number;
  moonPhase: MoonPhase;
};

const presenceOf = (hasCrossing: boolean, altitude: number, threshold: number): Presence => {
  if (hasCrossing) return 'crossing';
  return altitude > threshold ? 'above' : 'below';
};

const bodyDay = (body: Body, position: GeoPoint, from: Date, to: Date): BodyDay => {
  const { rises, sets } = riseSet(body, position, from, to);
  const middle = new Date((from.getTime() + to.getTime()) / 2);
  const crossing = rises.length + sets.length > 0;
  return { rises, sets, presence: presenceOf(crossing, bodyAltitude(body, position, middle), 0) };
};

const twilightDay = (kind: Twilight, position: GeoPoint, from: Date, to: Date): TwilightDay => {
  const { dawns, dusks } = twilights(kind, position, from, to);
  const middle = new Date((from.getTime() + to.getTime()) / 2);
  const crossing = dawns.length + dusks.length > 0;
  const altitude = bodyAltitude('sun', position, middle);
  return { dawns, dusks, presence: presenceOf(crossing, altitude, TWILIGHT_ALTITUDE[kind]) };
};

const darkNight = (position: GeoPoint, from: Date, to: Date): DarkNight | null => {
  const [start] = twilights('astronomical', position, from, to).dusks;
  if (!start) return null;
  const window = twilights('astronomical', position, start, new Date(start.getTime() + 36 * HOUR_MS));
  return { start, end: window.dawns[0] ?? null };
};

const isWaxing = (reference: Date, fraction: number): boolean =>
  moonIllumination(new Date(reference.getTime() + 6 * HOUR_MS)).fraction > fraction;

export function skySnapshot(position: GeoPoint, reference: Date) {
  const fraction = moonIllumination(reference).fraction;
  return {
    sunAltitude: bodyAltitude('sun', position, reference),
    moonAltitude: bodyAltitude('moon', position, reference),
    moonFraction: fraction,
    moonPhase: moonPhase(fraction, isWaxing(reference, fraction)),
  };
}

export function referenceInstant(day: string, timeZone: string, now: Date): Date {
  const { from, to } = dayBounds(day, timeZone);
  if (now >= from && now < to) return now;
  return new Date(localMidnight(day, timeZone).getTime() + 12 * HOUR_MS);
}

export function skyDay(position: GeoPoint, day: string, timeZone: string, now: Date): SkyDay {
  const { from, to } = dayBounds(day, timeZone);
  const reference = referenceInstant(day, timeZone, now);
  const night = darkNight(position, from, to);
  const astronomical = twilightDay('astronomical', position, from, to);
  return {
    sun: bodyDay('sun', position, from, to),
    moon: bodyDay('moon', position, from, to),
    twilights: {
      civil: twilightDay('civil', position, from, to),
      nautical: twilightDay('nautical', position, from, to),
      astronomical,
    },
    night,
    nightPresence: night ? 'crossing' : astronomical.presence,
    reference,
    ...skySnapshot(position, reference),
  };
}
