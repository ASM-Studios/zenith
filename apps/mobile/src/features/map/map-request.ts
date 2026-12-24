import app from '../../../app.json';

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
