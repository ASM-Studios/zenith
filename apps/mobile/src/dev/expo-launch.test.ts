import { describe, expect, it } from 'vitest';
import { readExpoLaunch } from './expo-launch.ts';

const url = 'exp://127.0.0.1:8081?__expo_disable_fab=1&__expo_disable_onboarding=1';
const opening = `Starting Metro Bundler\n› Opening ${url} on zenith\n`;

describe('readExpoLaunch', () => {
  it('keeps waiting until the bundle reached the device', () => {
    expect(readExpoLaunch('')).toEqual({ state: 'starting' });
    expect(readExpoLaunch(opening)).toEqual({ state: 'starting' });
  });

  it('gives the full link of the app, with the options that hide the Expo Go overlays', () => {
    const output = `${opening}Android Bundled 19501ms apps/mobile/index.ts (1426 modules)\n`;
    expect(readExpoLaunch(output)).toEqual({ state: 'opened', appUrl: url });
  });

  it('reports a bundle that does not compile', () => {
    expect(readExpoLaunch(`${opening}Android Bundling failed 812ms\n`)).toEqual({ state: 'failed' });
  });
});
