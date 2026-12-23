import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { TabParamList } from './routes.ts';

type IconName = ComponentProps<typeof Ionicons>['name'];

export const tabIcons: Record<keyof TabParamList, IconName> = {
  Home: 'planet',
  Weather: 'partly-sunny',
  Space: 'flash',
  Favorites: 'star',
  Account: 'person-circle',
};
