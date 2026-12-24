import { appendFileSync } from 'node:fs';
import { planBuild } from './build-plan.mjs';

const { EVENT_NAME, RELEASE_TAG, SIGNING_READY, GITHUB_OUTPUT } = process.env;

try {
  const plan = planBuild({ eventName: EVENT_NAME, tag: RELEASE_TAG, signingReady: SIGNING_READY === 'true' });
  const lines = Object.entries(plan).map(([name, value]) => `${name}=${value}\n`);
  process.stdout.write(lines.join(''));
  appendFileSync(GITHUB_OUTPUT, lines.join(''));
} catch (error) {
  process.stdout.write(`::error::${error.message}\n`);
  process.exitCode = 1;
}
