import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

export default async function serveBuild(): Promise<() => Promise<void>> {
  const server = await preview({
    root: fileURLToPath(new URL('..', import.meta.url)),
    preview: { host: '127.0.0.1', port: 0, proxy: {} },
  });
  const baseUrl = server.resolvedUrls?.local[0];
  if (baseUrl === undefined) {
    throw new Error('The preview server did not report its address.');
  }
  process.env.E2E_BASE_URL = baseUrl;
  return () => server.close();
}
