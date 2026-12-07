import { InstantSchema, type AwarenessLevel } from '@zenith/core';
import { z } from 'zod';

const LEVEL_OF_COLOR_ID = { '1': 'green', '2': 'yellow', '3': 'orange', '4': 'red' } as const satisfies Record<
  string,
  AwarenessLevel
>;

const UtcInstantSchema = InstantSchema.transform((instant) => new Date(instant).toISOString());

const LevelSchema = z.coerce
  .string()
  .pipe(z.enum(['1', '2', '3', '4']))
  .transform((colorId) => LEVEL_OF_COLOR_ID[colorId]);

const RangeSchema = z
  .object({ begin_time: UtcInstantSchema, end_time: UtcInstantSchema, color_id: LevelSchema })
  .transform(({ begin_time, end_time, color_id }) => ({ startsAt: begin_time, endsAt: end_time, level: color_id }));

const PhenomenonSchema = z
  .object({
    phenomenon_id: z.coerce.string(),
    phenomenon_max_color_id: LevelSchema,
    timelaps_items: z.array(RangeSchema).default([]),
  })
  .transform(({ phenomenon_id, phenomenon_max_color_id, timelaps_items }) => ({
    phenomenon: phenomenon_id,
    maxLevel: phenomenon_max_color_id,
    ranges: timelaps_items,
  }));

const DomainSchema = z
  .object({ domain_id: z.string(), phenomenon_items: z.array(PhenomenonSchema).default([]) })
  .transform(({ domain_id, phenomenon_items }) => ({ domain: domain_id, phenomena: phenomenon_items }));

const PeriodSchema = z
  .object({
    begin_validity_time: UtcInstantSchema,
    end_validity_time: UtcInstantSchema,
    timelaps: z.object({ domain_ids: z.array(DomainSchema) }),
  })
  .transform(({ begin_validity_time, end_validity_time, timelaps }) => ({
    startsAt: begin_validity_time,
    endsAt: end_validity_time,
    domains: timelaps.domain_ids,
  }));

export const VigilanceMapSchema = z
  .object({ product: z.object({ periods: z.array(PeriodSchema) }) })
  .transform(({ product }) => product.periods);

export type VigilancePeriod = z.output<typeof PeriodSchema>;
