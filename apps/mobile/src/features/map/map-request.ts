import app from '../../../app.json';

const TIMEOUT_MS = 10_000;

const MAP_HEADERS = {
  'User-Agent': `Zenith/${app.expo.version} (+https://github.com/ASM-Studios/zenith)`,
};

interface TileSource {
  readonly uri: string;
  readonly headers: typeof MAP_HEADERS;
  readonly cache: 'default' | 'force-cache';
}

export function tileSource(uri: string, platform: string): TileSource {
  return { uri, headers: MAP_HEADERS, cache: platform === 'android' ? 'force-cache' : 'default' };
}

export async function requestMapData<T>(url: string, read: (response: Response) => Promise<T>): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { credentials: 'omit', headers: MAP_HEADERS, signal: controller.signal });
    if (!response.ok) {
      throw new Error(`${url} answered ${response.status}`);
    }
    return await read(response);
  } finally {
    clearTimeout(timer);
  }
}
