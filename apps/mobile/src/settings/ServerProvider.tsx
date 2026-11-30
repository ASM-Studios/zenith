import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { defaultUrl, server } from '../api/api.ts';
import { createServerUrlStore } from './server-url-store.ts';

const store = createServerUrlStore(AsyncStorage);

type ServerContextValue = { serverUrl: string; defaultUrl: string; commit: (url: string) => Promise<void> };

const ServerContext = createContext<ServerContextValue | null>(null);

export function ServerProvider({ children }: { children: ReactNode }) {
  const [serverUrl, setServerUrl] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    void store
      .load()
      .catch(() => null)
      .then((saved) => {
        if (saved !== null) {
          server.set(saved);
        }
        if (current) {
          setServerUrl(server.get());
        }
      });
    return () => {
      current = false;
    };
  }, []);

  const commit = useCallback(async (url: string) => {
    await store.remember(url, defaultUrl);
    server.set(url);
    setServerUrl(url);
  }, []);

  const value = useMemo(() => (serverUrl === null ? null : { serverUrl, defaultUrl, commit }), [serverUrl, commit]);
  if (value === null) {
    return null;
  }
  return <ServerContext.Provider value={value}>{children}</ServerContext.Provider>;
}

export function useServer(): ServerContextValue {
  const value = useContext(ServerContext);
  if (value === null) {
    throw new Error('useServer must be used inside ServerProvider');
  }
  return value;
}
