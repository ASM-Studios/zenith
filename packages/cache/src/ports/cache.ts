import type { z } from 'zod';

export interface CacheStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, mode: 'EX', seconds: number): Promise<unknown>;
}

export interface CacheEntry<T> {
  value: T;
  updatedAt: Date;
}

export interface Cache {
  get<T>(key: string, schema: z.ZodType<T>): Promise<CacheEntry<T> | null>;
  set<T>(key: string, value: T, ttlSeconds: number, updatedAt?: Date): Promise<CacheEntry<T>>;
}
