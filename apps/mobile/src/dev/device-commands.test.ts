import { describe, expect, it } from 'vitest';
import { deviceCommands } from './device-commands.ts';

const url = 'exp://172.17.0.2:8081/--/sign-in?__expo_disable_fab=1&__expo_disable_onboarding=1';

describe('device commands', () => {
  it('quotes the address for the Android shell, which would cut it at the first ampersand', () => {
    expect(deviceCommands.android.openUrl(url).at(-1)).toContain(`-d '${url}' `);
  });

  it('opens the address on the booted iOS simulator without a shell', () => {
    expect(deviceCommands.ios.openUrl(url)).toEqual(['xcrun', 'simctl', 'openurl', 'booted', url]);
  });

  it.each(['android', 'ios'] as const)('ends the %s capture with the file on this machine', (platform) => {
    expect(deviceCommands[platform].capture('/tmp/a.png').at(-1)?.at(-1)).toBe('/tmp/a.png');
  });

  it.each(['android', 'ios'] as const)('freezes the clock on %s, so equal screens give equal images', (platform) => {
    expect(deviceCommands[platform].freezeStatusBar.flat().join(' ')).toMatch(/09:?41/);
  });
});
