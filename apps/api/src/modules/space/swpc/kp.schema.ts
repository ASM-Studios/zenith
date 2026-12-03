import { KpIndexSchema } from '@zenith/core';
import { z } from 'zod';
import { SwpcTimeSchema } from './time.ts';

export const KpRowsSchema = z.array(
  z.object({
    time_tag: SwpcTimeSchema,
    kp: KpIndexSchema,
    observed: z.enum(['observed', 'estimated', 'predicted']),
  }),
);

export type KpRow = z.infer<typeof KpRowsSchema>[number];
