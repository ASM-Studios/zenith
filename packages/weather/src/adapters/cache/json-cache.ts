import { z } from 'zod';
import type { Cache, CacheEntry, CacheStore } from '../../ports/cache.ts';
import type { WarnLogger } from '../../ports/logger.ts';

export interface CacheOptions {
  logger: WarnLogger;
  prefix?: string;
  now?: () => Date;
}

function envelope<T>(schema: z.ZodType<T>) {
  return z.object({ value: schema, updatedAt: z.iso.datetime().transform((iso) => new Date(iso)) });
}

export function createCache(store: CacheStore, options: CacheOptions): Cache {
  const { logger, prefix = 'zenith:', now = () => new Date() } = options;

  return {
    async get<T>(key: string, schema: z.ZodType<T>) {
      let raw: string | null;
      try {
        raw = await store.get(prefix + key);
      } catch (err) {
        logger.warn({ err, key }, 'cache read failed');
        return null;
      }
      if (raw === null) {
        return null;
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch (err) {
        logger.warn({ err, key }, 'cache entry is not valid JSON');
        return null;
      }
      const result = envelope(schema).safeParse(parsed);
      if (!result.success) {
        logger.warn({ key, issues: result.error.issues }, 'cache entry does not match its schema');
        return null;
      }
      return result.data;
    },

    async set<T>(key: string, value: T, ttlSeconds: number, updatedAt = now()) {
      if (!Number.isInteger(ttlSeconds) || ttlSeconds <= 0) {
        throw new RangeError(`ttlSeconds must be a positive integer, got ${ttlSeconds}`);
      }
      const entry: CacheEntry<T> = { value, updatedAt };
      const payload = JSON.stringify({ value, updatedAt: entry.updatedAt.toISOString() });
      try {
        await store.set(prefix + key, payload, 'EX', ttlSeconds);
      } catch (err) {
        logger.warn({ err, key }, 'cache write failed');
      }
      return entry;
    },
  };
}
