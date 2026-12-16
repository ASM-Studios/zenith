import { describe, expect, test } from 'vitest';
import { tabRoutes } from './routes.ts';
import { tabIcons } from './tab-icons.ts';

describe('tab icons', () => {
  test('gives every tab an icon', () => {
    expect(Object.keys(tabIcons).sort()).toEqual([...tabRoutes].sort());
  });
});
