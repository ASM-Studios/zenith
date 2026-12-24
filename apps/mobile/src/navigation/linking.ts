import type { RootStackParamList, TabParamList } from './routes.ts';
import { stackPaths, tabPaths } from './screen-paths.ts';

export const linkingPrefixes = ['exp://*'];

export const linkingConfig = {
  path: '--',
  initialRouteName: 'Tabs' as const,
  screens: {
    Tabs: { screens: tabPaths satisfies Record<keyof TabParamList, string> },
    ...(stackPaths satisfies Record<Exclude<keyof RootStackParamList, 'Tabs'>, string>),
  },
};

export function withoutParameters(path: string): string {
  return path.replace(/[?#].*$/s, '');
}
