export type SourcePreferences = Record<string, string>;

export function isSourcePreferences(value: unknown): value is SourcePreferences {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((id) => typeof id === 'string')
  );
}

export interface SourcePreferencesStores {
  signedIn: boolean;
  remote: { fetch(): Promise<SourcePreferences>; save(preferences: SourcePreferences): Promise<SourcePreferences> };
  local: { read(): Promise<SourcePreferences>; write(preferences: SourcePreferences): Promise<void> };
}

export function withChoice(
  preferences: SourcePreferences,
  dataType: string,
  providerId: string | null,
): SourcePreferences {
  const others = Object.entries(preferences).filter(([key]) => key !== dataType);
  return Object.fromEntries(providerId === null ? others : [...others, [dataType, providerId]]);
}

export async function loadSourcePreferences({ signedIn, remote, local }: SourcePreferencesStores) {
  if (!signedIn) {
    return local.read();
  }
  try {
    return await remote.fetch();
  } catch {
    return local.read();
  }
}

export async function chooseSource(
  { signedIn, remote, local }: SourcePreferencesStores,
  dataType: string,
  providerId: string | null,
): Promise<SourcePreferences> {
  if (signedIn) {
    try {
      return await remote.save(withChoice(await remote.fetch(), dataType, providerId));
    } catch {
      return saveLocally(local, dataType, providerId);
    }
  }
  return saveLocally(local, dataType, providerId);
}

async function saveLocally(local: SourcePreferencesStores['local'], dataType: string, providerId: string | null) {
  const next = withChoice(await local.read(), dataType, providerId);
  await local.write(next);
  return next;
}
