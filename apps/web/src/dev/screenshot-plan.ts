import { fallbackLanguage as language } from '../i18n/languages.ts';

export type Session = 'guest' | 'member';

export interface Viewport {
  name: 'desktop' | 'phone';
  width: number;
  height: number;
  mobile: boolean;
}

export interface ScreenshotTarget {
  route: string;
  path: string;
  screen: string;
  session: Session;
}

export const viewports: Viewport[] = [
  { name: 'desktop', width: 1280, height: 800, mobile: false },
  { name: 'phone', width: 390, height: 844, mobile: true },
];

function pathOf(route: string): string {
  return route === '' ? `/${language}` : `/${language}/${route}`;
}

function screenOf(route: string): string {
  return route === '' ? 'home' : route.replace(/\//g, '-');
}

function routeTarget(route: string, session: Session): ScreenshotTarget {
  return { route, path: pathOf(route), screen: screenOf(route), session };
}

export const screenshotTargets: ScreenshotTarget[] = [
  routeTarget('', 'guest'),
  routeTarget('sign-in', 'guest'),
  routeTarget('sign-up', 'guest'),
  routeTarget('verify-email', 'guest'),
  routeTarget('locations', 'member'),
  routeTarget('weather', 'member'),
  routeTarget('map', 'member'),
  routeTarget('sky', 'member'),
  routeTarget('space-weather', 'member'),
  routeTarget('legal', 'guest'),
  routeTarget('privacy', 'guest'),
  routeTarget('sources', 'guest'),
  routeTarget('settings', 'member'),
  routeTarget('settings/delete-account', 'member'),
  { route: '*', path: `/${language}/not-a-page`, screen: 'not-found', session: 'guest' },
];

export function screenshotFile(viewport: Viewport, target: ScreenshotTarget): string {
  return `web-${viewport.name}-${target.screen}.png`;
}
