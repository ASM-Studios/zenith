import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchArgs, launcherScript, parseLaunchTarget } from '../src/dev/launch-target.ts';
import { iosHostProblem } from '../src/dev/xcode-check.ts';
import { fail, hasCommand, run } from './shell.ts';

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(scriptsDir, '..', '..', '..');

const choice = parseLaunchTarget(launchArgs(process.argv.slice(2), process.env));
if (!choice.ok) {
  fail(choice.message);
}
if (choice.target === 'ios-simulator') {
  const problem = iosHostProblem(process.platform);
  if (problem !== undefined) {
    fail(problem);
  }
}
if (!hasCommand('docker')) {
  fail('Docker is needed to start the stack. Install it, then run this command again.');
}
if (!existsSync(join(repoRoot, '.env'))) {
  if (!hasCommand('python3')) {
    fail(
      'python3 is needed to create .env. Copy .env.example to .env and fill the secrets, then run this command again.',
    );
  }
  if (run('python3', [join(repoRoot, '.claude', 'scripts', 'env_file.py'), repoRoot]) !== 0) {
    fail('Could not create .env. Copy .env.example to .env and fill the secrets, then run this command again.');
  }
}

process.stdout.write('Starting the web app, the backend and Mailpit...\n');
const composeArgs = ['compose', '-f', 'docker-compose.dev.yml', 'up', '-d', '--build', '--wait'];
if (run('docker', composeArgs, { cwd: repoRoot }) !== 0) {
  fail('The stack did not become healthy. Read the logs with: docker compose -f docker-compose.dev.yml logs');
}

process.stdout.write('Loading the city data for the place search (the first run downloads it)...\n');
const seedArgs = ['compose', '-f', 'docker-compose.dev.yml', 'run', '--rm', 'seed-cities'];
if (run('docker', seedArgs, { cwd: repoRoot }) !== 0) {
  process.stdout.write(
    'The city data could not be loaded, so the place search finds nothing. Run npm run dev:all again to retry.\n',
  );
}

process.stdout.write(
  [
    '',
    'Stack ready:',
    '  web      http://localhost:8080',
    '  mailpit  http://localhost:8025 (http://10.0.2.2:8025 in the Android emulator, open it on this computer for a phone)',
    '  stop     npm run dev:down',
    '',
    '',
  ].join('\n'),
);
const status = run('node', [join(scriptsDir, launcherScript(choice.target))], { cwd: join(scriptsDir, '..') });
process.exit(status);
