import { DefaultTheme, NavigationContainer, useNavigationContainerRef, type Theme } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { StatusBar } from 'react-native';
import { PushProvider } from '../features/notifications/PushProvider.tsx';
import { useNotificationTap } from '../features/notifications/useNotificationTap.tsx';
import { darkPalette } from '../theme/palette.ts';
import { navigationColors } from '../theme/navigation-colors.ts';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { RootNavigator } from './RootNavigator.tsx';
import type { RootStackParamList } from './routes.ts';

export function AppNavigation() {
  const palette = useTheme();
  const dark = palette === darkPalette;
  const theme = useMemo<Theme>(() => ({ ...DefaultTheme, dark, colors: navigationColors(palette) }), [palette, dark]);
  const navigation = useNavigationContainerRef<RootStackParamList>();
  const [ready, setReady] = useState(false);
  useNotificationTap(navigation, ready);
  return (
    <PushProvider>
      <NavigationContainer onReady={() => setReady(true)} ref={navigation} theme={theme}>
        <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
        <RootNavigator />
      </NavigationContainer>
    </PushProvider>
  );
}
