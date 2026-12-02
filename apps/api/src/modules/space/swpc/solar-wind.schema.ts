import { z } from 'zod';
import { SwpcTimeSchema } from './time.ts';

export const WindRowsSchema = z.array(
  z.object({
    time_tag: SwpcTimeSchema,
    active: z.boolean(),
    proton_speed: z.number().nullish(),
    proton_density: z.number().nullish(),
  }),
);

export const MagRowsSchema = z.array(
  z.object({
    time_tag: SwpcTimeSchema,
    active: z.boolean(),
    bz_gsm: z.number().nullish(),
  }),
);

export type WindRow = z.infer<typeof WindRowsSchema>[number];
export type MagRow = z.infer<typeof MagRowsSchema>[number];
