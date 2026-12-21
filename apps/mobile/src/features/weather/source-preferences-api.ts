import type { ApiClient } from '../../api/client.ts';
import { isSourcePreferences, type SourcePreferences } from './source-preferences.ts';

const PREFERENCES_PATH = '/api/me/preferences';

function parsePreferences(data: unknown): SourcePreferences {
  const map =
    typeof data === 'object' && data !== null && 'sourcePreferences' in data ? data.sourcePreferences : undefined;
  if (isSourcePreferences(map)) {
    return map;
  }
  throw new TypeError('the source preferences must map data types to provider ids');
}

export function createSourcePreferencesApi(client: Pick<ApiClient, 'get' | 'put'>) {
  return {
    fetch: () => client.get(PREFERENCES_PATH, parsePreferences),
    save: (sourcePreferences: SourcePreferences) =>
      client.put(PREFERENCES_PATH, { sourcePreferences }, parsePreferences),
  };
}
