import { describe, expect, it } from 'vitest';
import { expoProgress } from './expo-output.ts';

const opening = '› Opening exp://172.17.0.2:8081?__expo_disable_fab=1&__expo_disable_onboarding=1 on zenith\n';
const bundled = 'Android Bundled 19501ms apps/mobile/index.ts (1426 modules)\n';

describe('expoProgress', () => {
  it('gives the address of the app once its bundle was served', () => {
    expect(expoProgress(opening + bundled, 'android')).toEqual({
      state: 'opened',
      appUrl: 'exp://172.17.0.2:8081?__expo_disable_fab=1&__expo_disable_onboarding=1',
    });
  });

  it('keeps waiting before the bundle is served', () => {
    expect(expoProgress(opening, 'android')).toEqual({ state: 'starting' });
  });

  it('ignores the bundle of the other platform', () => {
    expect(expoProgress(opening + bundled, 'ios')).toEqual({ state: 'starting' });
  });

  it('reports a bundle that failed', () => {
    expect(expoProgress(`${opening}Android Bundling failed 200ms`, 'android')).toEqual({ state: 'failed' });
  });
});
