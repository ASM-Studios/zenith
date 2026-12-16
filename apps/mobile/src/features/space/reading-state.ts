export type SpaceReading<T> = {
  data: T;
  status: 'fresh' | 'stale';
  updatedAt: Date;
  attributionName: string;
};

export type ReadingState<T> =
  { kind: 'loading' } | { kind: 'ready'; reading: SpaceReading<T> } | { kind: 'unavailable' };

export async function settle<T>(load: () => Promise<SpaceReading<T>>): Promise<ReadingState<T>> {
  try {
    return { kind: 'ready', reading: await load() };
  } catch {
    return { kind: 'unavailable' };
  }
}
