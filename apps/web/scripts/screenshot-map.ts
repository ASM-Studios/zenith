import { BASE_MAP, CLOUDS, RADAR } from '@zenith/core';
import type { Page } from 'playwright';

interface Answer {
  contentType: string;
  body: string;
}

const sampleSeconds = Date.UTC(2026, 0, 15, 21, 0, 0) / 1000;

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
  {
    prefix: RADAR.framesUrl,
    answer: () => ({
      contentType: 'application/json',
      body: JSON.stringify({
        host: RADAR.tileHost,
        radar: {
          past: Array.from({ length: 13 }, (_, index) => ({
            time: sampleSeconds + index * 600,
            path: `/v2/radar/sample${index}`,
          })),
        },
      }),
    }),
  },
  {
    prefix: RADAR.tileHost,
    answer: () =>
      svgTile(
        RADAR.tileSize,
        '<circle cx="200" cy="220" r="90" fill="#00a3e0"/><circle cx="215" cy="230" r="45" fill="#ffee00"/><circle cx="220" cy="235" r="18" fill="#ff4400"/>',
      ),
  },
  {
    prefix: CLOUDS.capabilitiesUrl,
    answer: () => ({
      contentType: 'text/xml',
      body: `<Dimension name="time" default="${new Date(sampleSeconds * 1000).toISOString()}"/>`,
    }),
  },
  {
    prefix: CLOUDS.wmsUrl,
    answer: () =>
      svgTile(
        CLOUDS.tileSize,
        '<rect width="512" height="512" fill="#555555"/><ellipse cx="300" cy="180" rx="190" ry="70" fill="#eeeeee"/>',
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
