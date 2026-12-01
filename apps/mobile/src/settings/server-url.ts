const androidEmulatorHost = 'http://10.0.2.2:8080';
const sharedHost = 'http://localhost:8080';
const callbackPath = '/en/verify-email';
const origin = /^(https?):\/\/(\[[\da-f:.]+\]|[\da-z](?:[\da-z.-]*[\da-z])?)(:\d{1,5})?\/?$/i;

const highestPort = 65535;

export function normalizeServerUrl(text: string): string | null {
  const match = origin.exec(text.trim());
  if (match === null) {
    return null;
  }
  const [, scheme = '', host = '', port = ''] = match;
  if (port !== '' && Number(port.slice(1)) > highestPort) {
    return null;
  }
  return `${scheme.toLowerCase()}://${host.toLowerCase()}${port}`;
}

export function defaultServerUrl(os: string): string {
  const override = normalizeServerUrl(process.env.EXPO_PUBLIC_API_URL ?? '');
  if (override !== null) {
    return override;
  }
  return os === 'android' ? androidEmulatorHost : sharedHost;
}

export function verificationCallbackUrl(serverUrl: string): string {
  return `${serverUrl}${callbackPath}`;
}
