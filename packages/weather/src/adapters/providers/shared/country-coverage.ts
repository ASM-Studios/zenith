import { BoundingBoxSchema, type BoundingBox, type Coverage } from '@zenith/core';
import { z } from 'zod';
import boxesFile from './country-boxes.json' with { type: 'json' };

const boxesByCountry = z.record(z.string(), z.array(BoundingBoxSchema).min(1)).parse(boxesFile);

export function countryBoxes(code: string): BoundingBox[] {
  const boxes = boxesByCountry[code];
  if (!boxes) {
    throw new Error(`no coverage boxes for country ${code}`);
  }
  return boxes;
}

export function countryCoverage(...codes: string[]): Coverage {
  return { kind: 'regions', regions: codes.flatMap(countryBoxes) };
}
