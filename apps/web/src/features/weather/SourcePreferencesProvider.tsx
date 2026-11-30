import { type ReactNode, useEffect, useMemo, useState } from 'react';
import type { SourcePreferences } from '../../api/preferences.ts';
import { useSession } from '../auth/useSession.ts';
import { SourcePreferencesContext } from './source-preferences-context.ts';
import { readStoredSourcePreferences } from './source-preferences-storage.ts';
import { chooseSource, loadSourcePreferences } from './source-preferences-store.ts';

export function SourcePreferencesProvider({ children }: { children: ReactNode }) {
  const { user, ready } = useSession();
  const signedIn = user !== null;
  const [preferences, setPreferences] = useState<SourcePreferences>(readStoredSourcePreferences);

  useEffect(() => {
    if (!ready) {
      return undefined;
    }
    let current = true;
    void loadSourcePreferences(signedIn)
      .catch(() => readStoredSourcePreferences())
      .then((loaded) => {
        if (current) {
          setPreferences(loaded);
        }
      });
    return () => {
      current = false;
    };
  }, [ready, signedIn]);

  const state = useMemo(
    () => ({
      preferences,
      choose: (dataType: string, providerId: string | null) =>
        chooseSource(signedIn, preferences, dataType, providerId).then(setPreferences, () => undefined),
    }),
    [preferences, signedIn],
  );
  return <SourcePreferencesContext value={state}>{children}</SourcePreferencesContext>;
}
