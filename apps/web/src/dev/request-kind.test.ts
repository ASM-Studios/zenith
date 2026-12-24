import { describe, expect, test } from 'vitest';
import { requestKind } from './request-kind.ts';

const app = 'http://127.0.0.1:41000';

function kindOf(url: string) {
  return requestKind(new URL(url, app), app);
}

describe('requestKind', () => {
  test('treats pages and assets of the app as part of the app', () => {
    expect(kindOf('/en/')).toBe('app');
    expect(kindOf('/assets/index.js')).toBe('app');
    expect(kindOf('/apiary')).toBe('app');
  });

  test('treats api and ping paths as API calls', () => {
    expect(kindOf('/api/auth/get-session')).toBe('api');
    expect(kindOf('/ping')).toBe('api');
  });

  test('treats another host or port as external, even on an api path', () => {
    expect(kindOf('https://example.com/api/weather/current')).toBe('external');
    expect(kindOf('http://127.0.0.1:3000/api/weather/current')).toBe('external');
  });
});
