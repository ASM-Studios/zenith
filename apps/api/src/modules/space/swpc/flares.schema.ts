import { z } from 'zod';
import { SwpcTimeSchema } from './time.ts';

export const FlaresProductSchema = z.array(z.unknown());

export const FlareRowSchema = z.object({
  begin_time: SwpcTimeSchema,
  max_time: SwpcTimeSchema.nullable(),
  end_time: SwpcTimeSchema.nullable(),
  max_class: z.string().nullable(),
});

export type FlareRow = z.infer<typeof FlareRowSchema>;
