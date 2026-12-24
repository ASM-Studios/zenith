import {
  DefaultTheme,
  getStateFromPath,
  NavigationContainer,
  type LinkingOptions,
  type Theme,
} from '@react-navigation/native';
import { useMemo } from 'react';
import { StatusBar } from 'react-native';
import { darkPalette } from '../theme/palette.ts';
import { navigationColors } from '../theme/navigation-colors.ts';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { linkingConfig, linkingPrefixes, withoutParameters } from './linking.ts';
import { RootNavigator } from './RootNavigator.tsx';
import type { RootStackParamList } from './routes.ts';

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: linkingPrefixes,
  config: linkingConfig,
  getStateFromPath: (path, options) => getStateFromPath(withoutParameters(path), options),
};

export function AppNavigation() {
  const palette = useTheme();
  const dark = palette === darkPalette;
  const theme = useMemo<Theme>(() => ({ ...DefaultTheme, dark, colors: navigationColors(palette) }), [palette, dark]);
  return (
    <NavigationContainer theme={theme} linking={linking}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <RootNavigator />
    </NavigationContainer>
  );
}
