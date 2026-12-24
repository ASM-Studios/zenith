import type { SpaceWeatherProvider } from '@zenith/core';
import { createDemoSpaceWeatherProvider } from './demo/provider.ts';
import { createSwpcProvider } from './swpc/provider.ts';

export function createSpaceWeatherSource({ offline = false }: { offline?: boolean } = {}): SpaceWeatherProvider {
  return offline ? createDemoSpaceWeatherProvider() : createSwpcProvider();
}
