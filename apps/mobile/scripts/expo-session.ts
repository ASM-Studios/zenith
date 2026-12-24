import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { expoProgress } from '../src/dev/expo-output.ts';
import type { Platform } from '../src/dev/screenshot-plan.ts';

const launchers: Record<Platform, string[]> = {
  android: ['emulator.ts', '--headless', '--expo'],
  ios: ['ios-simulator.ts'],
};

const launchTimeoutMs = 20 * 60_000;

export interface ExpoSession {
  appUrl: string;
  stop: () => void;
}

export async function startExpoSession(platform: Platform): Promise<ExpoSession> {
  const [script = '', ...flags] = launchers[platform];
  const launcher = spawn('node', [fileURLToPath(new URL(script, import.meta.url)), ...flags], {
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, CI: '1', ZENITH_SCREENSHOTS: '1' },
  });
  let output = '';
  let running = true;
  launcher.once('error', () => (running = false));
  launcher.once('exit', () => (running = false));
  for (const stream of [launcher.stdout, launcher.stderr]) {
    stream.on('data', (chunk: Buffer) => {
      process.stdout.write(chunk);
      output += chunk.toString();
    });
  }
  const stop = () => {
    if (running && launcher.pid !== undefined) {
      process.kill(-launcher.pid);
    }
  };

  async function waitForApp(deadline: number): Promise<string> {
    const progress = expoProgress(output, platform);
    if (progress.state === 'opened') {
      return progress.appUrl;
    }
    if (progress.state === 'failed' || !running || Date.now() > deadline) {
      stop();
      throw new Error('Expo did not open the app. Its output is above.');
    }
    await sleep(2000);
    return waitForApp(deadline);
  }

  return { appUrl: await waitForApp(Date.now() + launchTimeoutMs), stop };
}
