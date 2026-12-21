import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Home: undefined;
  Weather: undefined;
  Space: undefined;
  Favorites: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  LocationSearch: { mode: 'favorite' } | undefined;
  Ephemeris: undefined;
  SignIn: undefined;
  SignUp: undefined;
  ServerSettings: undefined;
};

export const tabRoutes = [
  'Home',
  'Weather',
  'Space',
  'Favorites',
  'Account',
] as const satisfies readonly (keyof TabParamList)[];

export const initialRoute = 'Home' as const satisfies keyof TabParamList;
