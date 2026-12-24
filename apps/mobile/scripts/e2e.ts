import { spawn } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseAdbDevices, readyEmulatorSerial } from '../src/dev/adb-devices.ts';
import { maestroArgs, maestroEnv } from '../src/dev/maestro-command.ts';
import { requireAndroidTools } from './android-tools.ts';
import { launchExpo } from './expo-launcher.ts';
import { capture, fail, run } from './shell.ts';
import { startStubServer } from './stub-server.ts';

const metroPort = 8081;
const flowsDir = fileURLToPath(new URL('../.maestro', import.meta.url));
const resultsDir = fileURLToPath(new URL('../test-results', import.meta.url));
const emulatorScript = fileURLToPath(new URL('emulator.ts', import.meta.url));

requireAndroidTools();
rmSync(resultsDir, { recursive: true, force: true });
mkdirSync(resultsDir, { recursive: true });
const env = { ...process.env, ...maestroEnv };
if (run('maestro', ['--version'], { env }) !== 0) {
  fail('Maestro was not found or cannot start. Run bash apps/mobile/scripts/dev-env/install-maestro.sh.');
}
if (run('node', [emulatorScript, '--headless']) !== 0) {
  fail('The emulator did not start.');
}
const serial = readyEmulatorSerial(parseAdbDevices(capture('adb', ['devices']))) ?? fail('No emulator is connected.');

function setAirplaneMode(state: 'enable' | 'disable'): number {
  return run('adb', ['-s', serial, 'shell', 'cmd', 'connectivity', 'airplane-mode', state]);
}

process.once('SIGINT', () => process.exit(130));
process.once('SIGTERM', () => process.exit(143));

const stub = await startStubServer();
for (const port of [metroPort, stub.port]) {
  if (run('adb', ['-s', serial, 'reverse', `tcp:${port}`, `tcp:${port}`]) !== 0) {
    fail(`adb reverse failed for port ${port}.`);
  }
}

const expo = launchExpo({ ANDROID_SERIAL: serial, EXPO_PUBLIC_API_URL: stub.url });
process.once('exit', expo.stop);
const appUrl = await expo.opened.catch((error: Error) => fail(error.message));

process.once('exit', () => setAirplaneMode('disable'));
if (setAirplaneMode('enable') !== 0) {
  fail('Could not cut the network of the emulator.');
}

const maestro = spawn('maestro', maestroArgs({ serial, flowsDir, resultsDir, appUrl, serverUrl: stub.url }), {
  stdio: 'inherit',
  env,
});
process.once('exit', () => maestro.kill());
const status = await new Promise<number>((resolve) => {
  maestro.once('exit', (code) => resolve(code ?? 1));
});

if (stub.unknownRequests.length > 0) {
  fail(
    `The app called routes without a stub. Add them to apps/web/scripts/stub-response.ts:\n${stub.unknownRequests.join('\n')}`,
  );
}
process.exit(status);
