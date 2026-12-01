const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

export function isSecureAuthUrl(value: string): boolean {
  const url = new URL(value);
  return url.protocol === 'https:' || loopbackHosts.has(url.hostname);
}
