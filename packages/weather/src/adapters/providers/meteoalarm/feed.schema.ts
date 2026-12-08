import { z } from 'zod';
import { UtcInstantSchema } from '../shared/scalars.ts';

const ParameterSchema = z.object({ valueName: z.string(), value: z.string() });

const AreaSchema = z.object({
  areaDesc: z.string().min(1),
  polygon: z.array(z.string()).default([]),
  geocode: z.array(ParameterSchema).default([]),
});

const InfoSchema = z.object({
  language: z.string().default(''),
  event: z.string().min(1),
  description: z.string().default(''),
  onset: UtcInstantSchema.optional(),
  effective: UtcInstantSchema.optional(),
  expires: UtcInstantSchema.optional(),
  parameter: z.array(ParameterSchema).default([]),
  area: z.array(AreaSchema).default([]),
});

const WarningSchema = z
  .object({
    alert: z.object({
      identifier: z.string().min(1),
      msgType: z.string(),
      references: z.string().default(''),
      info: z.array(InfoSchema).default([]),
    }),
  })
  .transform(({ alert }) => alert);

export const FeedSchema = z
  .object({ warnings: z.array(z.unknown()) })
  .transform(({ warnings }) => warnings.flatMap((warning) => WarningSchema.safeParse(warning).data ?? []));

export type FeedWarning = z.output<typeof WarningSchema>;
export type FeedInfo = FeedWarning['info'][number];
export type FeedArea = FeedInfo['area'][number];
