import { z } from 'zod';
import { InstantSchema } from '../weather/scalars.ts';

export const FlareClassificationSchema = z.string().regex(/^[ABCMX]\d+(\.\d+)?$/);

function isNotBefore(later: string | null, earlier: string | null): boolean {
  return later === null || earlier === null || Date.parse(later) >= Date.parse(earlier);
}

export const SolarFlareSchema = z
  .object({
    beginTime: InstantSchema,
    peakTime: InstantSchema.nullable(),
    endTime: InstantSchema.nullable(),
    classification: FlareClassificationSchema,
  })
  .refine((flare) => isNotBefore(flare.peakTime, flare.beginTime), {
    message: 'peak must not precede the beginning',
    path: ['peakTime'],
  })
  .refine((flare) => isNotBefore(flare.endTime, flare.peakTime ?? flare.beginTime), {
    message: 'end must not precede the peak',
    path: ['endTime'],
  });

export type SolarFlare = z.infer<typeof SolarFlareSchema>;
