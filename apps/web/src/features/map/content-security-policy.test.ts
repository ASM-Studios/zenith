import { BASE_MAP, CLOUDS, RADAR } from '@zenith/core';
import { expect, test } from 'vitest';
import headers from '../../../nginx/security-headers.conf?raw';

function sourcesOf(directive: string): string[] {
  const policy = /Content-Security-Policy "([^"]+)"/.exec(headers)?.[1] ?? '';
  const found = policy.split('; ').find((entry) => entry.startsWith(`${directive} `));
  return found?.split(' ').slice(1) ?? [];
}

const origins = (...urls: string[]) => urls.map((url) => new URL(url).origin);

test('images may come from this site, data addresses and the map tile hosts only', () => {
  expect(sourcesOf('img-src')).toEqual([
    "'self'",
    'data:',
    ...origins(BASE_MAP.tileUrl, RADAR.tileHost, CLOUDS.wmsUrl),
  ]);
});

test('scripts may call this site and the hosts that list the map images only', () => {
  expect(sourcesOf('connect-src')).toEqual(["'self'", ...origins(RADAR.framesUrl, CLOUDS.capabilitiesUrl)]);
});
