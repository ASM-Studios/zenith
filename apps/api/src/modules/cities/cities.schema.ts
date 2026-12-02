import { z } from 'zod';
import { withoutNul } from '../../lib/text.schema.ts';

export const maxCitiesPerSearch = 20;

export const citySearchQuery = z.object({
  q: withoutNul(z.string().trim().min(2).max(100)),
  limit: z.coerce.number().int().min(1).max(maxCitiesPerSearch).default(10),
});
