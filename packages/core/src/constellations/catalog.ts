import { z } from 'zod';
import constellationLinesData from './data/constellation-lines.json' with { type: 'json' };
import starsData from './data/stars.json' with { type: 'json' };
import { LatitudeSchema } from '../weather/geo-point.ts';

const StarRowSchema = z
  .tuple([z.number().int().positive(), z.number().min(0).lt(360), LatitudeSchema, z.number()])
  .transform(([hr, raDeg, decDeg, magnitude]) => ({ hr, raDeg, decDeg, magnitude }));

const ConstellationLinesSchema = z.record(
  z.string().regex(/^[A-Z][A-Za-z]{2}$/),
  z.array(z.tuple([z.number().int().positive(), z.number().int().positive()])),
);

export type Star = z.output<typeof StarRowSchema>;

export interface ConstellationLine {
  constellation: string;
  from: Star;
  to: Star;
}

export interface SkyCatalog {
  stars: Star[];
  lines: ConstellationLine[];
}

const resolveStar = (starsByHr: Map<number, Star>, hr: number, constellation: string): Star => {
  const star = starsByHr.get(hr);
  if (!star) {
    throw new Error(`constellation ${constellation} references unknown star HR ${hr}`);
  }
  return star;
};

export const parseSkyCatalog = (rawStars: unknown, rawLines: unknown): SkyCatalog => {
  const stars = z.array(StarRowSchema).parse(rawStars);
  const starsByHr = new Map(stars.map((star) => [star.hr, star]));
  const lines = Object.entries(ConstellationLinesSchema.parse(rawLines)).flatMap(([constellation, segments]) =>
    segments.map(([fromHr, toHr]) => ({
      constellation,
      from: resolveStar(starsByHr, fromHr, constellation),
      to: resolveStar(starsByHr, toHr, constellation),
    })),
  );
  return { stars, lines };
};

let cachedCatalog: SkyCatalog | undefined;

export const loadSkyCatalog = (): SkyCatalog => {
  cachedCatalog ??= parseSkyCatalog(starsData, constellationLinesData);
  return cachedCatalog;
};
