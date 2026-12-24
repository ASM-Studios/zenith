import { getStateFromPath } from '@react-navigation/core';
import { describe, expect, it } from 'vitest';
import { linkingConfig, withoutParameters } from './linking.ts';
import type { RootStackParamList } from './routes.ts';
import { stackPaths, tabPaths } from './screen-paths.ts';

const open = (path: string) => getStateFromPath<RootStackParamList>(withoutParameters(path), linkingConfig);

describe('deep links', () => {
  it.each(Object.entries(tabPaths))('opens the %s tab', (name, path) => {
    expect(open(`/--/${path}`)).toMatchObject({ routes: [{ name: 'Tabs', state: { routes: [{ name }] } }] });
  });

  it.each(Object.entries(stackPaths))('opens %s above the tabs', (name, path) => {
    expect(open(`/--/${path}`)).toMatchObject({ index: 1, routes: [{ name: 'Tabs' }, { name }] });
  });

  it('gives no parameter of the link to the screen', () => {
    const state = open('/--/location-search?mode=favorite#mode=favorite');
    expect(state?.routes[1]?.name).toBe('LocationSearch');
    expect(state?.routes[1]?.params).toBeUndefined();
  });

  it.each(['', '/', '/?__expo_disable_fab=1', '/sign-in', '/--/not-a-screen'])('ignores the path "%s"', (path) => {
    expect(open(path)).toBeUndefined();
  });
});
