import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultServerUrl, normalizeServerUrl, verificationCallbackUrl } from './server-url.ts';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('normalizeServerUrl', () => {
  it.each([
    ['https://zenith.example', 'https://zenith.example'],
    ['  http://192.168.1.20:8080/  ', 'http://192.168.1.20:8080'],
    ['HTTPS://Zenith.Example', 'https://zenith.example'],
    ['http://localhost:5173', 'http://localhost:5173'],
    ['http://[::1]:8080', 'http://[::1]:8080'],
  ])('accepts %s and keeps only the origin', (text, expected) => {
    expect(normalizeServerUrl(text)).toBe(expected);
  });

  it.each([
    '',
    '   ',
    'zenith.example',
    'ftp://zenith.example',
    'javascript:alert(1)',
    'https://',
    'https://user:secret@zenith.example',
    'https://zenith.example/app',
    'https://zenith.example/?next=1',
    'https://zenith.example/#top',
    'https://zenith .example',
    'http://zenith.example:65536',
  ])('rejects %j', (text) => {
    expect(normalizeServerUrl(text)).toBeNull();
  });
});

describe('defaultServerUrl', () => {
  it('reaches the web entry point through the Android emulator alias', () => {
    expect(defaultServerUrl('android')).toBe('http://10.0.2.2:8080');
  });

  it('reaches the web entry point on localhost from the iOS simulator, which shares its network', () => {
    expect(defaultServerUrl('ios')).toBe('http://localhost:8080');
  });

  it('lets EXPO_PUBLIC_API_URL replace the platform default', () => {
    vi.stubEnv('EXPO_PUBLIC_API_URL', 'http://192.168.1.20:8080/');
    expect(defaultServerUrl('android')).toBe('http://192.168.1.20:8080');
  });

  it('ignores an EXPO_PUBLIC_API_URL that is not a server origin', () => {
    vi.stubEnv('EXPO_PUBLIC_API_URL', 'not a url');
    expect(defaultServerUrl('ios')).toBe('http://localhost:8080');
  });
});

describe('verificationCallbackUrl', () => {
  it('points at the English verify-email page of the server', () => {
    expect(verificationCallbackUrl('https://zenith.example')).toBe('https://zenith.example/en/verify-email');
  });
});
