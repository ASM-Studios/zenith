import { bodyAltitude } from '../ephemeris/altitude.ts';
import { TWILIGHT_ALTITUDE } from '../ephemeris/twilights.ts';
import type { HorizontalPosition } from '../ephemeris/types.ts';
import type { GeoPoint } from '../weather/geo-point.ts';
import type { ConstellationAnchor } from './anchor.ts';
import { constellationAnchors } from './anchor.ts';
import { loadSkyCatalog } from './catalog.ts';
import type { CompassPoint } from './compass.ts';
import { compassPoint } from './compass.ts';
import { starsHorizontal } from './star-horizontal.ts';

export interface ConstellationVisibilityOptions {
  stepMinutes?: number;
  minAltitude?: number;
  maxSunAltitude?: number;
}

export interface ConstellationVisibility {
  constellation: string;
  window: { from: Date; to: Date };
  bestTime: Date;
  altitude: number;
  azimuth: number;
  direction: CompassPoint;
}

interface SkySample {
  date: Date;
  positions: HorizontalPosition[] | undefined;
}

interface VisibleSample {
  date: Date;
  horizontal: HorizontalPosition;
}

interface VisibleRun {
  from: Date;
  to: Date;
  peak: VisibleSample;
}

const MINUTE_MS = 60_000;
const DEFAULT_STEP_MINUTES = 10;
const DEFAULT_MIN_ALTITUDE = 15;

const sampleTimes = (from: Date, to: Date, stepMinutes: number): Date[] => {
  const times: Date[] = [];
  for (let time = from.getTime(); time <= to.getTime(); time += stepMinutes * MINUTE_MS) {
    times.push(new Date(time));
  }
  return times;
};

const visibleRuns = (track: readonly (VisibleSample | undefined)[]): VisibleRun[] => {
  const runs: VisibleRun[] = [];
  let current: VisibleRun | undefined;
  for (const sample of track) {
    if (sample === undefined) {
      current = undefined;
    } else if (current === undefined) {
      current = { from: sample.date, to: sample.date, peak: sample };
      runs.push(current);
    } else {
      current.to = sample.date;
      if (sample.horizontal.altitude > current.peak.horizontal.altitude) current.peak = sample;
    }
  }
  return runs;
};

const highestRun = (runs: readonly VisibleRun[]): VisibleRun | undefined =>
  runs.reduce<VisibleRun | undefined>(
    (best, run) => (best === undefined || run.peak.horizontal.altitude > best.peak.horizontal.altitude ? run : best),
    undefined,
  );

const skySamples = (
  anchors: readonly ConstellationAnchor[],
  position: GeoPoint,
  times: readonly Date[],
  maxSunAltitude: number,
): SkySample[] =>
  times.map((date) => ({
    date,
    positions:
      bodyAltitude('sun', position, date) > maxSunAltitude ? undefined : starsHorizontal(anchors, position, date),
  }));

const anchorTrack = (
  samples: readonly SkySample[],
  anchorIndex: number,
  minAltitude: number,
): (VisibleSample | undefined)[] =>
  samples.map(({ date, positions }) => {
    const horizontal = positions?.[anchorIndex];
    return horizontal !== undefined && horizontal.altitude >= minAltitude ? { date, horizontal } : undefined;
  });

const runVisibility = (constellation: string, { from, to, peak }: VisibleRun): ConstellationVisibility => ({
  constellation,
  window: { from, to },
  bestTime: peak.date,
  altitude: peak.horizontal.altitude,
  azimuth: peak.horizontal.azimuth,
  direction: compassPoint(peak.horizontal.azimuth),
});

export const visibleConstellations = (
  position: GeoPoint,
  from: Date,
  to: Date,
  options: ConstellationVisibilityOptions = {},
): ConstellationVisibility[] => {
  const {
    stepMinutes = DEFAULT_STEP_MINUTES,
    minAltitude = DEFAULT_MIN_ALTITUDE,
    maxSunAltitude = TWILIGHT_ALTITUDE.nautical,
  } = options;
  if (stepMinutes <= 0) throw new Error(`stepMinutes must be positive, got ${stepMinutes}`);
  if (from >= to) return [];
  const anchors = constellationAnchors(loadSkyCatalog());
  const samples = skySamples(anchors, position, sampleTimes(from, to, stepMinutes), maxSunAltitude);
  return anchors
    .flatMap(({ constellation }, anchorIndex) => {
      const run = highestRun(visibleRuns(anchorTrack(samples, anchorIndex, minAltitude)));
      return run === undefined ? [] : [runVisibility(constellation, run)];
    })
    .toSorted((a, b) => b.altitude - a.altitude);
};
