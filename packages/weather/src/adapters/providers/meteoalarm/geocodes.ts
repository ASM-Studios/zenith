import { z } from 'zod';
import aliasesFile from './emma-aliases.json' with { type: 'json' };

const EMMA_ID = 'EMMA_ID';

const zoneOfAlias = z.record(z.string(), z.record(z.string(), z.string())).parse(aliasesFile);

export function zoneOfGeocode(type: string, value: string): string | null {
  return type === EMMA_ID ? value : (zoneOfAlias[type]?.[value] ?? null);
}
