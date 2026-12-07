import { isCountryCode, minCityQueryLength } from '@zenith/core';
import { z } from 'zod';
import { withoutNul } from '../../lib/text.schema.ts';

export const maxCitiesPerSearch = 20;

export const citySearchQuery = z.object({
  q: withoutNul(z.string().trim().min(minCityQueryLength).max(100)),
  country: z.string().toUpperCase().refine(isCountryCode, 'Unknown country code').optional(),
  limit: z.coerce.number().int().min(1).max(maxCitiesPerSearch).default(10),
});
