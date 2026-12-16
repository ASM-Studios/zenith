import { ProviderAttributionSchema } from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';
import type { SpaceReading } from './reading-state.ts';

type Schema<T> = { parse(data: unknown): T };

function field(source: unknown, name: string): unknown {
  return typeof source === 'object' && source !== null && name in source ? Reflect.get(source, name) : undefined;
}

export function parseSpaceReading<T>(body: unknown, schema: Schema<T>): SpaceReading<T> {
  const status = field(body, 'status');
  const updatedAt = new Date(String(field(body, 'updatedAt')));
  if ((status !== 'fresh' && status !== 'stale') || Number.isNaN(updatedAt.getTime())) {
    throw new TypeError('invalid space weather reading');
  }
  const attribution = ProviderAttributionSchema.parse(field(field(body, 'provider'), 'attribution'));
  return { data: schema.parse(field(body, 'data')), status, updatedAt, attributionName: attribution.name };
}

export function fetchSpaceReading<T>(api: Pick<ApiClient, 'get'>, path: string, schema: Schema<T>) {
  return api.get(path, (body) => parseSpaceReading(body, schema));
}
