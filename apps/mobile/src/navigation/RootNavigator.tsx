import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SignInScreen } from '../auth/SignInScreen.tsx';
import { SignUpScreen } from '../auth/SignUpScreen.tsx';
import { EphemerisScreen } from '../features/ephemeris/EphemerisScreen.tsx';
import { legalPageTitles } from '../features/legal/legal-pages.ts';
import { LegalScreen } from '../features/legal/LegalScreen.tsx';
import { LocationSearchScreen } from '../features/location/LocationSearchScreen.tsx';
import { ServerSettingsScreen } from '../settings/ServerSettingsScreen.tsx';
import type { RootStackParamList } from './routes.ts';
import { TabsNavigator } from './TabsNavigator.tsx';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Tabs" component={TabsNavigator} options={{ headerShown: false }} />
      <Stack.Screen
        name="LocationSearch"
        component={LocationSearchScreen}
        options={({ route }) => ({
          title: route.params?.mode === 'favorite' ? 'Add a favorite' : 'Choose a place',
          presentation: 'modal',
        })}
      />
      <Stack.Screen name="Ephemeris" component={EphemerisScreen} options={{ title: 'Ephemeris' }} />
      <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: 'Sign in', presentation: 'modal' }} />
      <Stack.Screen
        name="SignUp"
        component={SignUpScreen}
        options={{ title: 'Create an account', presentation: 'modal' }}
      />
      <Stack.Screen name="ServerSettings" component={ServerSettingsScreen} options={{ title: 'Server' }} />
      <Stack.Screen
        name="Legal"
        component={LegalScreen}
        options={({ route }) => ({ title: legalPageTitles[route.params.page] })}
      />
    </Stack.Navigator>
  );
}
