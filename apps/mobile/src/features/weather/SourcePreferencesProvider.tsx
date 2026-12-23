import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../../api/api.ts';
import { useSession } from '../../auth/SessionProvider.tsx';
import { chooseSource, loadSourcePreferences, type SourcePreferences } from './source-preferences.ts';
import { createSourcePreferencesApi } from './source-preferences-api.ts';
import { createLocalSourcePreferences } from './source-preferences-storage.ts';

type SourcePreferencesValue = {
  preferences: SourcePreferences;
  choose: (dataType: string, providerId: string | null) => void;
};

const SourcePreferencesContext = createContext<SourcePreferencesValue | null>(null);

const remote = createSourcePreferencesApi(api);
const local = createLocalSourcePreferences(AsyncStorage);

export function SourcePreferencesProvider({ children }: { children: ReactNode }) {
  const { state } = useSession();
  const signedIn = state.status === 'signedIn';
  const [preferences, setPreferences] = useState<SourcePreferences>({});
  const stores = useMemo(() => ({ signedIn, remote, local }), [signedIn]);

  useEffect(() => {
    let current = true;
    void loadSourcePreferences(stores).then((loaded) => {
      if (current) {
        setPreferences(loaded);
      }
    });
    return () => {
      current = false;
    };
  }, [stores]);

  const choose = useCallback(
    (dataType: string, providerId: string | null) => {
      void chooseSource(stores, dataType, providerId).then(setPreferences);
    },
    [stores],
  );

  const value = useMemo(() => ({ preferences, choose }), [preferences, choose]);
  return <SourcePreferencesContext.Provider value={value}>{children}</SourcePreferencesContext.Provider>;
}

export function useSourcePreferences(): SourcePreferencesValue {
  const value = useContext(SourcePreferencesContext);
  if (value === null) {
    throw new Error('useSourcePreferences must be used inside SourcePreferencesProvider');
  }
  return value;
}
