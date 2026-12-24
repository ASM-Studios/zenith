import { BASE_MAP } from '@zenith/core';
import type { Page } from 'playwright';

interface Answer {
  contentType: string;
  body: string;
}

function svgTile(size: number, shapes: string): Answer {
  return {
    contentType: 'image/svg+xml',
    body: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${shapes}</svg>`,
  };
}

const answers: readonly { prefix: string; answer: () => Answer }[] = [
  {
    prefix: new URL(BASE_MAP.tileUrl).origin,
    answer: () =>
      svgTile(
        256,
        '<rect width="256" height="256" fill="#aad3df" stroke="#8fbccb"/><path d="M0 60L120 30L200 120L150 256H0Z" fill="#f2efe9"/>',
      ),
  },
];

export async function mockMapHosts(page: Page): Promise<void> {
  await page.route(
    (url) => url.protocol === 'https:',
    (route) => {
      const url = route.request().url();
      const known = answers.find(({ prefix }) => url.startsWith(prefix));
      return known === undefined
        ? route.abort()
        : route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, ...known.answer() });
    },
  );
}
