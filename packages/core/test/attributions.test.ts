import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { dataSources, softwareLibraries } from '../src/index.ts';

const document = readFileSync(new URL('../../../ATTRIBUTIONS.md', import.meta.url), 'utf8');
const URL_PATTERN = /https?:\/\/[^\s),]+/;

function plain(markdown: string): string {
  return markdown.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replaceAll('*', '');
}

function urlIn(text: string | undefined): string | undefined {
  return text?.match(URL_PATTERN)?.[0].replace(/\.$/, '');
}

function backticked(text: string | undefined): string | undefined {
  return text?.match(/`([^`]+)`/)?.[1];
}

function sourceOf(block: string) {
  const [name = '', ...lines] = (block.split(/^## /m)[0] ?? '').split('\n');
  const field = (label: string) => lines.find((line) => line.startsWith(label))?.slice(label.length);
  const licence = field('- Licence: ') ?? '';
  const licenceUrl = licence.match(/\]\((https?:\/\/[^)]+)\)/)?.[1] ?? urlIn(field('- Terms: '));
  const notices = lines.filter((line) => line.startsWith('- Notice')).map((line) => backticked(line));
  return {
    name: name.trim(),
    url: urlIn(field('- Product page: ') ?? field('- Source: ')),
    license: plain(licence),
    ...(licenceUrl ? { licenseUrl: licenceUrl } : {}),
    attribution: backticked(field('- Attribution: ')),
    ...(notices.length > 0 ? { notices } : {}),
  };
}

describe('the sources shown in the apps', () => {
  test('match every data entry of ATTRIBUTIONS.md, in order and with the same wording', () => {
    const documented = document.split(/^### /m).slice(1).map(sourceOf);
    expect(dataSources).toEqual(documented);
  });

  test('match the software table of ATTRIBUTIONS.md', () => {
    const rows = [...document.matchAll(/^\| \[([^\]]+)\]\(([^)]+)\) \| ([^|]+) \| ([^|]+) \|$/gm)];
    const documented = rows.map(([, name, url, license, use]) => ({
      name,
      url,
      license: license?.trim(),
      use: use?.trim(),
    }));
    expect(softwareLibraries).toEqual(documented);
  });
});
