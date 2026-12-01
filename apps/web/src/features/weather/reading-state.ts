import type { WeatherReading } from '@zenith/weather';

export type ReadingState<T> =
  { kind: 'loading' } | { kind: 'ready'; reading: WeatherReading; data: T } | { kind: 'unavailable' };
