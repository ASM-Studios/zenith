import type { Platform } from './screenshot-plan.ts';

export type Command = [name: string, ...args: string[]];

export interface DeviceCommands {
  freezeStatusBar: Command[];
  openUrl: (url: string) => Command;
  capture: (file: string) => Command[];
}

const deviceFile = '/sdcard/zenith-screenshot.png';

function systemUiDemo(...extras: string[]): Command {
  return ['adb', 'shell', 'am', 'broadcast', '-a', 'com.android.systemui.demo', ...extras];
}

export const deviceCommands: Record<Platform, DeviceCommands> = {
  android: {
    freezeStatusBar: [
      ['adb', 'shell', 'settings', 'put', 'global', 'sysui_demo_allowed', '1'],
      systemUiDemo('-e', 'command', 'enter'),
      systemUiDemo('-e', 'command', 'clock', '-e', 'hhmm', '0941'),
      systemUiDemo('-e', 'command', 'notifications', '-e', 'visible', 'false'),
    ],
    openUrl: (url) => ['adb', 'shell', `am start -a android.intent.action.VIEW -d '${url}' -p host.exp.exponent`],
    capture: (file) => [
      ['adb', 'shell', 'screencap', '-p', deviceFile],
      ['adb', 'pull', deviceFile, file],
    ],
  },
  ios: {
    freezeStatusBar: [['xcrun', 'simctl', 'status_bar', 'booted', 'override', '--time', '09:41']],
    openUrl: (url) => ['xcrun', 'simctl', 'openurl', 'booted', url],
    capture: (file) => [['xcrun', 'simctl', 'io', 'booted', 'screenshot', file]],
  },
};
