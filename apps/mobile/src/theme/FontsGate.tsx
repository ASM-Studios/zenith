import {
  InterTight_300Light,
  InterTight_400Regular,
  InterTight_500Medium,
  InterTight_600SemiBold,
  useFonts,
} from '@expo-google-fonts/inter-tight';
import type { ReactNode } from 'react';

export function FontsGate({ children }: { children: ReactNode }) {
  const [loaded, failed] = useFonts({
    InterTight_300Light,
    InterTight_400Regular,
    InterTight_500Medium,
    InterTight_600SemiBold,
  });
  return loaded || failed !== null ? children : null;
}
