import { describe, expect, it } from 'vitest';
import { tileSource } from './map-request.ts';

const USER_AGENT = expect.stringMatching(/^Zenith\/\d+\.\d+\.\d+ \(\+https:\/\/github\.com\/ASM-Studios\/zenith\)$/);

describe('tileSource', () => {
  it('names the app and never asks Android to skip the cache', () => {
    expect(tileSource('https://tile.test/1.png', 'android')).toEqual({
      uri: 'https://tile.test/1.png',
      headers: { 'User-Agent': USER_AGENT },
      cache: 'force-cache',
    });
  });

  it('lets iOS follow the caching headers of the server', () => {
    expect(tileSource('https://tile.test/1.png', 'ios').cache).toBe('default');
  });
});
