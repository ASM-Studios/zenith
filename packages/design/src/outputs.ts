import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { format, resolveConfig } from 'prettier';
import { renderCss } from './render-css.ts';
import { renderMobileTokens } from './render-mobile.ts';
import { parseTokens } from './tokens.ts';

export type GeneratedFile = { path: string; content: string };

const targets = [
  { path: 'apps/web/src/styles/tokens.css', parser: 'css', render: renderCss },
  { path: 'apps/mobile/src/theme/tokens.ts', parser: 'typescript', render: renderMobileTokens },
] as const;

export async function generateFiles(repoRoot: string): Promise<GeneratedFile[]> {
  const tokens = parseTokens(JSON.parse(await readFile(join(repoRoot, 'packages/design/tokens.json'), 'utf8')));
  return Promise.all(
    targets.map(async ({ path, parser, render }) => {
      const options = (await resolveConfig(join(repoRoot, path))) ?? {};
      return { path, content: await format(render(tokens), { ...options, parser }) };
    }),
  );
}

export async function staleFiles(repoRoot: string, files: GeneratedFile[]): Promise<GeneratedFile[]> {
  const current = await Promise.all(files.map(({ path }) => readFile(join(repoRoot, path), 'utf8').catch(() => '')));
  return files.filter((_, index) => current[index] !== files[index]?.content);
}
