import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { deviceCommands, type Command } from '../src/dev/device-commands.ts';
import {
  screenshotFile,
  screenshotTargets,
  screenUrl,
  type Platform,
  type ScreenshotTarget,
} from '../src/dev/screenshot-plan.ts';
import { settledFrame, type Frame, type FrameCamera } from '../src/dev/settled-frame.ts';
import { tabPaths } from '../src/navigation/screen-paths.ts';
import { startExpoSession } from './expo-session.ts';
import { startSampleServer, type SampleServer } from './screenshot-server.ts';
import { fail, run } from './shell.ts';

const probePath = '/api/space-weather/kp';
const probeAttempts = 24;
const frameAttempts = 20;

const [platform, directory] = process.argv.slice(2);
if ((platform !== 'android' && platform !== 'ios') || directory === undefined) {
  fail('Usage: screenshot.ts <android|ios> <directory>');
}
const outDir = resolve(directory);
mkdirSync(outDir, { recursive: true });
const workFile = join(mkdtempSync(join(tmpdir(), 'zenith-')), 'frame.png');

function execute([name, ...args]: Command): void {
  if (run(name, args, { stdio: ['ignore', 'ignore', 'inherit'] }) !== 0) {
    throw new Error(`This command failed: ${name} ${args.join(' ')}`);
  }
}

function captureFrame(on: Platform): Frame {
  deviceCommands[on].capture(workFile).forEach(execute);
  return readFileSync(workFile);
}

async function waitForDeepLinks(open: (path: string) => void, server: SampleServer, attempts: number): Promise<void> {
  if (server.answered(probePath)) {
    return;
  }
  if (attempts === 0) {
    throw new Error('The space weather link did not open its screen, or the app cannot reach the sample server.');
  }
  open(tabPaths.Space);
  await sleep(10_000);
  await waitForDeepLinks(open, server, attempts - 1);
}

async function homeFrame(camera: FrameCamera): Promise<Frame> {
  return (await settledFrame(camera, [], frameAttempts)) ?? camera.capture();
}

async function captureTargets(
  on: Platform,
  open: (path: string) => void,
  [target, ...rest]: ScreenshotTarget[],
  earlier: Frame[] = [],
): Promise<string[]> {
  if (target === undefined) {
    return [];
  }
  const file = screenshotFile(on, target);
  const camera = { capture: () => captureFrame(on), wait: () => sleep(1500) };
  open(tabPaths.Home);
  const start = target.path === tabPaths.Home ? [] : [await homeFrame(camera)];
  open(target.path);
  const settled = await settledFrame(camera, [...earlier, ...start], frameAttempts);
  const frame = settled ?? captureFrame(on);
  writeFileSync(join(outDir, file), frame);
  process.stdout.write(`${file}${settled === undefined ? ' did not settle on a new screen' : ''}\n`);
  const failed = await captureTargets(on, open, rest, [...earlier, frame]);
  return settled === undefined ? [file, ...failed] : failed;
}

async function captureApp(on: Platform): Promise<string[]> {
  const server = await startSampleServer();
  try {
    const session = await startExpoSession(on);
    try {
      const open = (path: string) => execute(deviceCommands[on].openUrl(screenUrl(session.appUrl, path)));
      deviceCommands[on].freezeStatusBar.forEach(execute);
      await waitForDeepLinks(open, server, probeAttempts);
      return await captureTargets(on, open, screenshotTargets);
    } finally {
      session.stop();
    }
  } finally {
    server.close();
  }
}

const failed = await captureApp(platform);
if (failed.length > 0) {
  fail(`These screens are blank, still moving or a copy of an earlier one: ${failed.join(', ')}`);
}
process.exit(0);
