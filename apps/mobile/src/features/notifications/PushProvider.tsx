import * as Notifications from 'expo-notifications';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState, Linking } from 'react-native';
import { useSession } from '../../auth/SessionProvider.tsx';
import { push } from './push.ts';
import type { PushStatus } from './push-registration.ts';
import type { PushAction } from './push-text.ts';

type PushContextValue = { status: PushStatus | null; act: (action: PushAction) => Promise<void> };

const PushContext = createContext<PushContextValue | null>(null);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function onTokenChange(listener: (nativeToken: string) => void) {
  return push.canReceive
    ? Notifications.addPushTokenListener(({ data }) => {
        if (typeof data === 'string') {
          listener(data);
        }
      })
    : null;
}

export function PushProvider({ children }: { children: ReactNode }) {
  const { state } = useSession();
  const userId = state.status === 'signedIn' ? state.user.id : null;
  const [report, setReport] = useState<{ userId: string; status: PushStatus } | null>(null);

  useEffect(() => {
    if (userId === null) {
      return undefined;
    }
    const show = (status: PushStatus) => setReport({ userId, status });
    void push.signIn().then(show);
    const tokenChanges = onTokenChange((nativeToken) => void push.tokenChanged(nativeToken).then(show));
    const returns = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        void push.recheck().then(show);
      }
    });
    return () => {
      tokenChanges?.remove();
      returns.remove();
    };
  }, [userId]);

  const value = useMemo<PushContextValue>(
    () => ({
      status: report !== null && report.userId === userId ? report.status : null,
      act: async (action) => {
        if (action === 'settings') {
          await Linking.openSettings().catch(() => undefined);
          return;
        }
        if (userId !== null) {
          setReport({ userId, status: await (action === 'enable' ? push.enable() : push.disable()) });
        }
      },
    }),
    [report, userId],
  );
  return <PushContext.Provider value={value}>{children}</PushContext.Provider>;
}

export function usePush(): PushContextValue {
  const value = useContext(PushContext);
  if (value === null) {
    throw new Error('usePush must be used inside PushProvider');
  }
  return value;
}
