import { formatIllumination } from '@zenith/core';
import type { SkyMap } from '@zenith/core';
import { constellationName, language } from './sky-text.ts';

type MapLabelInput = { map: SkyMap; instant: Date; timeZone: string; highlighted: string | null };

const formatMoment = (instant: Date, timeZone: string): string =>
  new Intl.DateTimeFormat(language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(instant);

export const mapLabel = ({ map, instant, timeZone, highlighted }: MapLabelInput): string => {
  const sky = `Sky map. Sky at ${formatMoment(instant, timeZone)} with ${map.stars.length} stars, north at the top and east on the left.`;
  return highlighted === null ? sky : `${sky} ${constellationName(highlighted)} is highlighted.`;
};

export const mapFacts = (map: SkyMap, magnitudeLimit: number): string[] => [
  `${map.stars.length} stars down to magnitude ${magnitudeLimit}`,
  map.moon === null
    ? 'The Moon is below the horizon.'
    : `The Moon is up, ${formatIllumination(map.moon.fraction, language)} lit.`,
];
