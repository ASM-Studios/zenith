import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Home: undefined;
  Space: undefined;
  Map: undefined;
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
  'Space',
  'Map',
  'Favorites',
  'Account',
] as const satisfies readonly (keyof TabParamList)[];

export const initialRoute = 'Home' as const satisfies keyof TabParamList;
