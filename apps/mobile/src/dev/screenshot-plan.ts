import { stackPaths, tabPaths } from '../navigation/screen-paths.ts';

export type Platform = 'android' | 'ios';

export interface ScreenshotTarget {
  route: string;
  path: string;
}

export const screenshotTargets: ScreenshotTarget[] = Object.entries({ ...tabPaths, ...stackPaths }).map(
  ([route, path]) => ({ route, path }),
);

export function screenshotFile(platform: Platform, target: ScreenshotTarget): string {
  return `${platform}-${target.path}.png`;
}

export function screenUrl(appUrl: string, path: string): string {
  const [address = '', flags] = appUrl.split('?', 2);
  const url = `${address.replace(/\/+$/, '')}/--/${path}`;
  return flags === undefined ? url : `${url}?${flags}`;
}
