import { expect, it } from 'vitest';
import { maestroArgs, maestroEnv } from './maestro-command.ts';

const args = maestroArgs({
  serial: 'emulator-5554',
  flowsDir: '/repo/.maestro',
  resultsDir: '/repo/test-results',
  appUrl: 'exp://127.0.0.1:8081?a=1&b=2',
  serverUrl: 'http://127.0.0.1:41000',
});

it('runs the flows on the emulator only, even when a phone is plugged in', () => {
  expect(args.slice(0, 2)).toEqual(['--device=emulator-5554', 'test']);
  expect(args.at(-1)).toBe('/repo/.maestro');
});

it('passes the app link and the stub address to the flows unchanged', () => {
  expect(args).toContain('APP_URL=exp://127.0.0.1:8081?a=1&b=2');
  expect(args).toContain('SERVER_URL=http://127.0.0.1:41000');
});

it('writes the JUnit report and the screenshots in the results folder', () => {
  expect(args).toEqual(
    expect.arrayContaining([
      '--format=JUNIT',
      '--output=/repo/test-results/report.xml',
      '--test-output-dir=/repo/test-results',
    ]),
  );
});

it('turns the analytics off', () => {
  expect(maestroEnv.MAESTRO_CLI_NO_ANALYTICS).toBe('1');
});
