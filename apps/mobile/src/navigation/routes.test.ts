import { expect, test } from 'vitest';
import { initialRoute, tabRoutes } from './routes.ts';

test('the app opens on the Home route', () => {
  expect(initialRoute).toBe('Home');
});

test('the tabs are Home, Space, Favorites and Account in that order', () => {
  expect(tabRoutes).toEqual(['Home', 'Space', 'Favorites', 'Account']);
});

test('the initial route is one of the tabs', () => {
  expect(tabRoutes).toContain(initialRoute);
});
