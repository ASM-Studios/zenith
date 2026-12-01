import { describe, expect, it } from 'vitest';
import { launchArgs, launcherScript, parseLaunchTarget } from './launch-target.ts';

describe('parseLaunchTarget', () => {
  it('defaults to the Android emulator without a flag', () => {
    expect(parseLaunchTarget([])).toEqual({ ok: true, target: 'android-emulator' });
  });

  it('picks the iOS simulator with --ios', () => {
    expect(parseLaunchTarget(['--ios'])).toEqual({ ok: true, target: 'ios-simulator' });
  });

  it('picks a real Android phone with --phone', () => {
    expect(parseLaunchTarget(['--phone'])).toEqual({ ok: true, target: 'android-phone' });
  });

  it('refuses --ios and --phone together', () => {
    const choice = parseLaunchTarget(['--ios', '--phone']);
    expect(choice).toEqual({ ok: false, message: expect.stringContaining('not both') });
  });

  it('rejects an unknown flag and names it', () => {
    const choice = parseLaunchTarget(['--tablet']);
    expect(choice).toEqual({ ok: false, message: expect.stringContaining('--tablet') });
  });
});

describe('launcherScript', () => {
  it('maps each target to its launcher script', () => {
    expect(launcherScript('android-emulator')).toBe('emulator.ts');
    expect(launcherScript('ios-simulator')).toBe('ios-simulator.ts');
    expect(launcherScript('android-phone')).toBe('phone.ts');
  });
});

describe('launchArgs', () => {
  it('keeps the flags given after the npm separator', () => {
    expect(launchArgs(['--phone'], {})).toEqual(['--phone']);
  });

  it('recovers a flag that npm swallowed as a config option', () => {
    expect(launchArgs([], { npm_config_ios: 'true' })).toEqual(['--ios']);
    expect(launchArgs([], { npm_config_phone: 'true' })).toEqual(['--phone']);
  });

  it('lists a flag once when both sources carry it', () => {
    expect(launchArgs(['--ios'], { npm_config_ios: 'true' })).toEqual(['--ios']);
  });

  it('ignores a config option that is not true', () => {
    expect(launchArgs([], { npm_config_ios: '' })).toEqual([]);
  });
});
