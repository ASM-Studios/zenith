import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateFiles, staleFiles } from '../src/outputs.ts';

const repoRoot = fileURLToPath(new URL('../../..', import.meta.url));
const stale = await staleFiles(repoRoot, await generateFiles(repoRoot));
const names = stale.map(({ path }) => path).join(', ');

if (process.argv.includes('--check') && stale.length > 0) {
  process.stderr.write(`stale: ${names}\nrun npm run design:sync\n`);
  process.exit(1);
}

await Promise.all(stale.map(({ path, content }) => writeFile(join(repoRoot, path), content)));
process.stdout.write(stale.length === 0 ? 'themes already in sync\n' : `updated ${names}\n`);
