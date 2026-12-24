type TileStatus = 'loading' | 'healthy' | 'failed';

export type TileResults = Readonly<Record<string, boolean>>;

export function tileStatus(keys: readonly string[], results: TileResults): TileStatus {
  if (keys.some((key) => results[key] === undefined)) return 'loading';
  return keys.length === 0 || keys.some((key) => results[key]) ? 'healthy' : 'failed';
}
