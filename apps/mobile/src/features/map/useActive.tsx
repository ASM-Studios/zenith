import { useIsFocused } from '@react-navigation/native';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

function subscribe(onChange: () => void): () => void {
  const subscription = AppState.addEventListener('change', onChange);
  return () => subscription.remove();
}

export function useActive(): boolean {
  const focused = useIsFocused();
  const foreground = useSyncExternalStore(subscribe, () => AppState.currentState !== 'background');
  return focused && foreground;
}
