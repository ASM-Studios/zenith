import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { generateFiles, staleFiles } from './outputs.ts';

const repoRoot = fileURLToPath(new URL('../../..', import.meta.url));

test('the committed web and mobile themes match the Penpot token snapshot', async () => {
  const files = await generateFiles(repoRoot);
  expect(files.map(({ path }) => path)).toEqual(['apps/web/src/styles/tokens.css', 'apps/mobile/src/theme/tokens.ts']);
  expect(
    (await staleFiles(repoRoot, files)).map(({ path }) => path),
    'run npm run design:sync',
  ).toEqual([]);
});

test('staleFiles reports a file that differs and a file that is missing', async () => {
  const root = await mkdtemp(join(tmpdir(), 'design-'));
  await mkdir(join(root, 'out'));
  await writeFile(join(root, 'out/same.txt'), 'a');
  await writeFile(join(root, 'out/changed.txt'), 'old');
  const files = [
    { path: 'out/same.txt', content: 'a' },
    { path: 'out/changed.txt', content: 'new' },
    { path: 'out/missing.txt', content: 'b' },
  ];
  expect((await staleFiles(root, files)).map(({ path }) => path)).toEqual(['out/changed.txt', 'out/missing.txt']);
});
