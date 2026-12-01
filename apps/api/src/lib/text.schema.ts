import type { z } from 'zod';

export function withoutNul(schema: z.ZodString) {
  return schema.refine((value) => !value.includes('\u0000'), 'must not contain the NUL character');
}
