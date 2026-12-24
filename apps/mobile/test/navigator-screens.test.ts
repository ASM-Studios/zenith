import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { screenshotTargets } from '../src/dev/screenshot-plan.ts';

const navigators = ['RootNavigator.tsx', 'TabsNavigator.tsx'];

const source = navigators
  .map((file) => readFileSync(new URL(`../src/navigation/${file}`, import.meta.url), 'utf8'))
  .join('\n');

const screens = [...source.matchAll(/<\w+\.Screen\s+name="(\w+)"/g)].flatMap(([, name]) => name ?? []);

it('reads the name of every screen of the navigators', () => {
  expect(screens).toHaveLength(source.match(/\.Screen\b/g)?.length ?? 0);
  expect(screens).toContain('Home');
});

it('gives every screen of the navigators a deep link and a screenshot target', () => {
  const targets = new Set(['Tabs', ...screenshotTargets.map((target) => target.route)]);
  const missing = screens.filter((screen) => !targets.has(screen));
  expect(missing, 'Add the path of these screens to src/navigation/screen-paths.ts').toEqual([]);
});

it('has no screenshot target for a screen that left the navigators', () => {
  const removed = screenshotTargets.map((target) => target.route).filter((route) => !screens.includes(route));
  expect(removed, 'Remove these screens from src/navigation/screen-paths.ts').toEqual([]);
});
