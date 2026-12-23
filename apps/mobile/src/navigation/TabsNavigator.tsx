import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AccountScreen } from '../features/account/AccountScreen.tsx';
import { FavoritesScreen } from '../features/favorites/FavoritesScreen.tsx';
import { HomeScreen } from '../features/home/HomeScreen.tsx';
import { CurrentScreen } from '../features/weather/CurrentScreen.tsx';
import { SpaceScreen } from '../features/space/SpaceScreen.tsx';
import { tabIcons } from './tab-icons.ts';
import { initialRoute, type TabParamList } from './routes.ts';

type TabIconProps = { color: string; size: number };

const tabIconOf =
  (route: keyof TabParamList) =>
  ({ color, size }: TabIconProps) => <Ionicons name={tabIcons[route]} color={color} size={size} />;

const Tabs = createBottomTabNavigator<TabParamList>();

export function TabsNavigator() {
  return (
    <Tabs.Navigator
      initialRouteName={initialRoute}
      screenOptions={({ route }) => ({ tabBarIcon: tabIconOf(route.name) })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Weather" component={CurrentScreen} />
      <Tabs.Screen name="Space" component={SpaceScreen} options={{ title: 'Space weather' }} />
      <Tabs.Screen name="Favorites" component={FavoritesScreen} />
      <Tabs.Screen name="Account" component={AccountScreen} />
    </Tabs.Navigator>
  );
}
