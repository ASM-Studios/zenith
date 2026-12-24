import { z } from 'zod';

const provided = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

export const LegalIdentitySchema = z.object({
  publisherName: provided,
  publisherStatus: provided,
  publisherAddress: provided,
  director: provided,
  contactEmail: provided,
  hostName: provided,
  hostAddress: provided,
});

export type LegalIdentity = Partial<z.output<typeof LegalIdentitySchema>>;
