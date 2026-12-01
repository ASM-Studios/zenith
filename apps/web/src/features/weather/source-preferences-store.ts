import { fetchSourcePreferences, saveSourcePreferences, type SourcePreferences } from '../../api/preferences.ts';
import { readStoredSourcePreferences, writeStoredSourcePreferences } from './source-preferences-storage.ts';

export async function loadSourcePreferences(signedIn: boolean): Promise<SourcePreferences> {
  const local = readStoredSourcePreferences();
  if (!signedIn) {
    return local;
  }
  const remote = await fetchSourcePreferences();
  if (Object.keys(local).length === 0) {
    return remote;
  }
  const synced = await saveSourcePreferences({ ...remote, ...local });
  writeStoredSourcePreferences({});
  return synced;
}

export async function chooseSource(
  signedIn: boolean,
  current: SourcePreferences,
  dataType: string,
  providerId: string | null,
): Promise<SourcePreferences> {
  const others = Object.entries(current).filter(([key]) => key !== dataType);
  const next = Object.fromEntries(providerId === null ? others : [...others, [dataType, providerId]]);
  if (signedIn) {
    return saveSourcePreferences(next);
  }
  writeStoredSourcePreferences(next);
  return next;
}
