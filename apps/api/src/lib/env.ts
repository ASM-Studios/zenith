import { LegalIdentitySchema } from '@zenith/core';
import { z } from 'zod';
import { isSecureAuthUrl } from './https-policy.ts';

export const serverEnv = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  HOST: z.string().min(1).default('0.0.0.0'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

export const databaseEnv = z.object({
  DATABASE_URL: z.url(),
});

export const redisEnv = z.object({
  REDIS_URL: z.url(),
});

const isOrigin = (value: string) => URL.canParse(value) && new URL(value).origin === value;

export const authEnv = z.object({
  PASSWORD_PEPPER: z.string().min(32),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  BETTER_AUTH_TRUSTED_ORIGINS: z
    .string()
    .refine(
      (value) => value === '' || value.split(',').every(isOrigin),
      'expected comma-separated origins such as http://localhost:5173',
    )
    .optional(),
});

export const weatherEnv = z.object({
  MET_NORWAY_CONTACT: z.string().min(1).default('https://github.com/ASM-Studios/zenith'),
  METEO_FRANCE_API_KEY: z
    .string()
    .trim()
    .optional()
    .transform((key) => key || undefined),
});

const optionalSecret = (minLength: number) =>
  z.preprocess((value) => (value === '' ? undefined : value), z.string().min(minLength).optional());

export const notificationEnv = z.object({
  INTERNAL_API_TOKEN: optionalSecret(32),
  EXPO_ACCESS_TOKEN: optionalSecret(1),
});

export const mailEnv = z.object({
  SMTP_URL: z.url({ protocol: /^smtps?$/ }),
  MAIL_FROM: z.string().min(3),
});

export const legalEnv = z.object({
  LEGAL_PUBLISHER_NAME: z.string().optional(),
  LEGAL_PUBLISHER_STATUS: z.string().optional(),
  LEGAL_PUBLISHER_ADDRESS: z.string().optional(),
  LEGAL_DIRECTOR: z.string().optional(),
  LEGAL_CONTACT_EMAIL: z.string().optional(),
  LEGAL_HOST_NAME: z.string().optional(),
  LEGAL_HOST_ADDRESS: z.string().optional(),
});

const appEnv = z
  .object({
    ...serverEnv.shape,
    ...databaseEnv.shape,
    ...redisEnv.shape,
    ...authEnv.shape,
    ...weatherEnv.shape,
    ...mailEnv.shape,
    ...notificationEnv.shape,
    ...legalEnv.shape,
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && !isSecureAuthUrl(env.BETTER_AUTH_URL)) {
      ctx.addIssue({
        code: 'custom',
        path: ['BETTER_AUTH_URL'],
        message: 'must use https in production, except on a loopback host',
      });
    }
  });

export type Env = Record<string, string | undefined>;

export class ConfigError extends Error {
  override name = 'ConfigError';
}

export function parseEnv<S extends z.ZodType>(schema: S, env: Env): z.output<S> {
  const result = schema.safeParse(env);
  if (!result.success) {
    throw new ConfigError(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export function loadConfig(env: Env) {
  const parsed = parseEnv(appEnv, env);
  return {
    server: {
      env: parsed.NODE_ENV,
      host: parsed.HOST,
      port: parsed.API_PORT,
      logLevel: parsed.LOG_LEVEL,
    },
    database: { url: parsed.DATABASE_URL },
    redis: { url: parsed.REDIS_URL },
    auth: {
      passwordPepper: parsed.PASSWORD_PEPPER,
      secret: parsed.BETTER_AUTH_SECRET,
      url: parsed.BETTER_AUTH_URL,
    },
    weather: { metNorwayContact: parsed.MET_NORWAY_CONTACT, meteoFranceApiKey: parsed.METEO_FRANCE_API_KEY },
    mail: { smtpUrl: parsed.SMTP_URL, from: parsed.MAIL_FROM },
    legal: LegalIdentitySchema.parse({
      publisherName: parsed.LEGAL_PUBLISHER_NAME,
      publisherStatus: parsed.LEGAL_PUBLISHER_STATUS,
      publisherAddress: parsed.LEGAL_PUBLISHER_ADDRESS,
      director: parsed.LEGAL_DIRECTOR,
      contactEmail: parsed.LEGAL_CONTACT_EMAIL,
      hostName: parsed.LEGAL_HOST_NAME,
      hostAddress: parsed.LEGAL_HOST_ADDRESS,
    }),
    notifications: { internalToken: parsed.INTERNAL_API_TOKEN, expoAccessToken: parsed.EXPO_ACCESS_TOKEN },
  };
}

export type Config = ReturnType<typeof loadConfig>;

const workerEnv = z.object({
  ...serverEnv.pick({ NODE_ENV: true, LOG_LEVEL: true }).shape,
  ...redisEnv.shape,
  API_URL: z.url().default('http://api:3000'),
  INTERNAL_API_TOKEN: notificationEnv.shape.INTERNAL_API_TOKEN,
});

export function loadWorkerConfig(env: Env) {
  const parsed = parseEnv(workerEnv, env);
  return {
    server: { env: parsed.NODE_ENV, logLevel: parsed.LOG_LEVEL },
    redis: { url: parsed.REDIS_URL },
    notifications: { apiUrl: parsed.API_URL, internalToken: parsed.INTERNAL_API_TOKEN },
  };
}
