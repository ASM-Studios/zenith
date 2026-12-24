import type { NavigatorScreenParams } from '@react-navigation/native';
import type { LegalPageId } from '../features/legal/legal-pages.ts';

export type TabParamList = { Home: undefined; Space: undefined; Favorites: undefined; Account: undefined };

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  LocationSearch: { mode: 'favorite' } | undefined;
  Ephemeris: undefined;
  SignIn: undefined;
  SignUp: undefined;
  ServerSettings: undefined;
  Legal: { page: LegalPageId };
};

export const tabRoutes = ['Home', 'Space', 'Favorites', 'Account'] as const satisfies readonly (keyof TabParamList)[];

export const initialRoute = 'Home' as const satisfies keyof TabParamList;
