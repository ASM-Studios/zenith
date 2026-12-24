import { formatAltitude } from '@zenith/core';
import type { ConstellationVisibility, ObservingNight } from '@zenith/core';
import { clock, compassWords, constellationName, language } from './sky-text.ts';

export type ConstellationRowContent = {
  constellation: string;
  name: string;
  onMap: boolean;
  details: string[];
  label: string;
  hint: string;
  toggleLabel: string;
};

export const constellationRow = (
  { constellation, window, bestTime, direction, altitude }: ConstellationVisibility,
  timeZone: string,
  onMap: boolean,
): ConstellationRowContent => {
  const name = constellationName(constellation);
  const best = clock(bestTime, timeZone);
  const details = [
    `Visible ${clock(window.from, timeZone)} to ${clock(window.to, timeZone)}`,
    `Best time ${best}, ${compassWords[direction]}, ${formatAltitude(altitude, language)} high`,
  ];
  return {
    constellation,
    name,
    onMap,
    details,
    label: [name, ...(onMap ? ['Visible now'] : []), ...details].join('. '),
    hint: onMap ? 'Highlights it on the map' : `Moves the map to ${best} and highlights it`,
    toggleLabel: `Show ${name} on the map`,
  };
};

export const nightSummary = (night: ObservingNight | null, visibleCount: number, timeZone: string): string[] => {
  if (night === null) return ['The sky does not get dark enough tonight.'];
  const summary = `Night from ${clock(night.from, timeZone)} to ${clock(night.to, timeZone)}, constellations at least 15° up.`;
  return visibleCount === 0 ? [summary, 'No constellation rises high enough tonight.'] : [summary];
};

export const jumpAnnouncement = (constellation: string, instant: Date, timeZone: string): string =>
  `Map moved to ${clock(instant, timeZone)}, ${constellationName(constellation)} is highlighted.`;
