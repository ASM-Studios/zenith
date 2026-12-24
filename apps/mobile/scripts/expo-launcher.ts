import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { readExpoLaunch } from '../src/dev/expo-launch.ts';

const mobileDir = fileURLToPath(new URL('..', import.meta.url));
const openTimeoutMs = 15 * 60_000;

export interface ExpoLauncher {
  opened: Promise<string>;
  stop: () => void;
}

export function launchExpo(env: NodeJS.ProcessEnv): ExpoLauncher {
  const expo = spawn('npx', ['expo', 'start', '--android', '--localhost', '--clear'], {
    cwd: mobileDir,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, ...env, CI: '1' },
  });
  let output = '';
  let running = true;
  expo.once('error', () => (running = false));
  expo.once('exit', () => (running = false));
  const record = (chunk: Buffer) => {
    process.stdout.write(chunk);
    output += chunk.toString();
  };
  expo.stdout.on('data', record);
  expo.stderr.on('data', record);

  async function waitForApp(deadline: number): Promise<string> {
    const launch = readExpoLaunch(output);
    if (launch.state === 'opened') {
      return launch.appUrl;
    }
    if (launch.state === 'failed' || !running || Date.now() > deadline) {
      throw new Error('Expo did not open the app. Its output is above.');
    }
    await sleep(2000);
    return waitForApp(deadline);
  }

  return {
    opened: waitForApp(Date.now() + openTimeoutMs),
    stop: () => {
      if (running && expo.pid !== undefined) {
        process.kill(-expo.pid);
      }
    },
  };
}
