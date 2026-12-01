import { z } from 'zod';
import { withoutNul } from '../../lib/text.schema.ts';

const sourceName = withoutNul(z.string().min(1).max(64));

export const putPreferencesBody = z.object({
  sourcePreferences: z.record(sourceName, sourceName),
});
