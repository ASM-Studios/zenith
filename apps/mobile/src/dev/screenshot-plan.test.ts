import { describe, expect, it } from 'vitest';
import { screenshotFile, screenshotTargets, screenUrl } from './screenshot-plan.ts';

describe('mobile screenshot plan', () => {
  it('starts with the home screen, which every other capture is compared to', () => {
    expect(screenshotTargets[0]).toEqual({ route: 'Home', path: 'home' });
  });

  it('gives every target a distinct file name that the PR report accepts', () => {
    const files = screenshotTargets.map((target) => screenshotFile('ios', target));
    expect(new Set(files).size).toBe(files.length);
    expect(files.filter((file) => !/^ios-[a-z0-9-]+\.png$/.test(file))).toEqual([]);
  });

  it('names a file after its platform and screen', () => {
    expect(screenshotFile('android', { route: 'SignIn', path: 'sign-in' })).toBe('android-sign-in.png');
  });

  it('adds the screen to the address Expo opened and keeps the flags that hide the developer menu', () => {
    expect(screenUrl('exp://172.17.0.2:8081?__expo_disable_fab=1', 'sign-in')).toBe(
      'exp://172.17.0.2:8081/--/sign-in?__expo_disable_fab=1',
    );
    expect(screenUrl('exp://127.0.0.1:8081/', 'home')).toBe('exp://127.0.0.1:8081/--/home');
  });
});
