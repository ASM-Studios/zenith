export type LaunchTarget = 'android-emulator' | 'ios-simulator' | 'android-phone';

export type LaunchChoice = { ok: true; target: LaunchTarget } | { ok: false; message: string };

const launchers: Record<LaunchTarget, string> = {
  'android-emulator': 'emulator.ts',
  'ios-simulator': 'ios-simulator.ts',
  'android-phone': 'phone.ts',
};

export function parseLaunchTarget(args: string[]): LaunchChoice {
  const unknown = args.find((arg) => arg !== '--ios' && arg !== '--phone');
  if (unknown !== undefined) {
    return {
      ok: false,
      message: `Unknown option ${unknown}. Use --ios for the iOS simulator or --phone for a real Android phone.`,
    };
  }
  const ios = args.includes('--ios');
  const phone = args.includes('--phone');
  if (ios && phone) {
    return { ok: false, message: 'Choose one of --ios and --phone, not both.' };
  }
  if (ios) {
    return { ok: true, target: 'ios-simulator' };
  }
  return { ok: true, target: phone ? 'android-phone' : 'android-emulator' };
}

export function launcherScript(target: LaunchTarget): string {
  return launchers[target];
}

export function launchArgs(argv: string[], env: Record<string, string | undefined>): string[] {
  const fromNpm = ['ios', 'phone'].filter((name) => env[`npm_config_${name}`] === 'true').map((name) => `--${name}`);
  return [...new Set([...argv, ...fromNpm])];
}
