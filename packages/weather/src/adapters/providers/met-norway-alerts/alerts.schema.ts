import { z } from 'zod';
import { UtcInstantSchema } from '../shared/scalars.ts';

const PropertiesSchema = z.object({
  id: z.string().min(1),
  type: z.string().default('Alert'),
  awareness_level: z.string(),
  awareness_type: z.string(),
  eventAwarenessName: z.string().min(1),
  area: z.string().min(1),
  description: z.string().default(''),
});

const FeatureSchema = z
  .object({
    properties: PropertiesSchema,
    when: z.object({ interval: z.tuple([UtcInstantSchema], UtcInstantSchema) }),
  })
  .transform(({ properties, when }) => ({
    id: properties.id,
    messageType: properties.type,
    level: properties.awareness_level,
    awarenessType: properties.awareness_type,
    event: properties.eventAwarenessName,
    area: properties.area,
    description: properties.description.trim() || null,
    startsAt: when.interval[0],
    endsAt: when.interval[1] ?? null,
  }));

export const MetAlertsSchema = z.object({ features: z.array(FeatureSchema) }).transform(({ features }) => features);

export type MetAlert = z.output<typeof FeatureSchema>;
