import { z } from 'zod';

export const SwpcTimeSchema = z.iso
  .datetime({ local: true })
  .transform((time) => (time.endsWith('Z') ? time : `${time}Z`));
