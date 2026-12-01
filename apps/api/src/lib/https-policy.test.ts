import { describe, expect, it } from 'vitest';
import { isSecureAuthUrl } from './https-policy.ts';

describe('isSecureAuthUrl', () => {
  it.each(['https://zenith.example', 'http://localhost:3000', 'http://127.0.0.1:3000', 'http://[::1]:3000'])(
    'accepts %s',
    (url) => {
      expect(isSecureAuthUrl(url)).toBe(true);
    },
  );

  it.each(['http://zenith.example', 'http://10.0.2.2:3000', 'http://localhost.zenith.example'])('rejects %s', (url) => {
    expect(isSecureAuthUrl(url)).toBe(false);
  });
});
