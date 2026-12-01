import { api } from './api.ts';

export type SourcePreferences = Record<string, string>;

export function isSourcePreferences(value: unknown): value is SourcePreferences {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((id) => typeof id === 'string')
  );
}

function parsePreferences(data: unknown): SourcePreferences {
  const map =
    typeof data === 'object' && data !== null && 'sourcePreferences' in data ? data.sourcePreferences : undefined;
  if (isSourcePreferences(map)) {
    return map;
  }
  throw new TypeError('the source preferences must map data types to provider ids');
}

export function fetchSourcePreferences(): Promise<SourcePreferences> {
  return api.get('/api/me/preferences', parsePreferences);
}

export function saveSourcePreferences(sourcePreferences: SourcePreferences): Promise<SourcePreferences> {
  return api.put('/api/me/preferences', { sourcePreferences }, parsePreferences);
}
