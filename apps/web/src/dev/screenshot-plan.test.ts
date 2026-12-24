import type { RouteObject } from 'react-router';
import { describe, expect, it } from 'vitest';
import { routes } from '../routes.tsx';
import { screenshotFile, screenshotTargets, viewports, type ScreenshotTarget } from './screenshot-plan.ts';

function leafPatterns(entries: RouteObject[]): string[] {
  return entries.flatMap((entry) => {
    if (entry.children !== undefined) {
      return leafPatterns(entry.children);
    }
    if (entry.index === true) {
      return [''];
    }
    return entry.path === undefined ? [] : [entry.path];
  });
}

function languageChildren(): RouteObject[] {
  const language = routes.find((entry) => entry.path === '/:lang');
  if (language?.children === undefined) {
    throw new Error('The /:lang route has no children.');
  }
  return language.children;
}

function routesOf(targets: ScreenshotTarget[]): string[] {
  return targets.map((target) => target.route).toSorted();
}

describe('screenshot plan', () => {
  it('gives every leaf route of the app a screenshot target', () => {
    expect(leafPatterns(languageChildren()).toSorted()).toEqual(routesOf(screenshotTargets));
  });

  it('gives every target and viewport a distinct file', () => {
    const files = viewports.flatMap((viewport) => screenshotTargets.map((target) => screenshotFile(viewport, target)));
    expect(new Set(files).size).toBe(files.length);
  });

  it('keeps every target on an English path', () => {
    expect(screenshotTargets.every((target) => target.path === '/en' || target.path.startsWith('/en/'))).toBe(true);
  });

  it('names a file after its viewport and screen', () => {
    const phone = viewports.find((viewport) => viewport.name === 'phone');
    const signIn = screenshotTargets.find((target) => target.route === 'sign-in');
    if (phone === undefined || signIn === undefined) {
      throw new Error('The phone viewport or the sign-in target is missing.');
    }
    expect(screenshotFile(phone, signIn)).toBe('web-phone-sign-in.png');
  });

  it('uses screen names made of lowercase letters, digits and dashes', () => {
    expect(screenshotTargets.every((target) => /^[a-z0-9-]+$/.test(target.screen))).toBe(true);
  });

  it('signs in only for the pages behind a session', () => {
    const members = screenshotTargets.filter((target) => target.session === 'member');
    expect(routesOf(members)).toEqual([
      'locations',
      'map',
      'settings',
      'settings/delete-account',
      'sky',
      'space-weather',
      'weather',
    ]);
  });
});
