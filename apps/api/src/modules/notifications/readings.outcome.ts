import { NoWeatherProviderError, WeatherSourceError } from '@zenith/weather';

export type ReadingOutcome<T> = { status: 'ready'; data: T } | { status: 'skipped' } | { status: 'failed' };

export interface ReadingLogger {
  error(obj: object, msg: string): void;
}

interface TimedReading<T> {
  data: T;
  status: 'fresh' | 'stale';
}

const isNotCovered = (error: unknown) =>
  error instanceof NoWeatherProviderError || (error instanceof WeatherSourceError && error.kind === 'unsupported');

const failureDetails = (error: unknown) =>
  error instanceof WeatherSourceError ? { providerId: error.providerId, kind: error.kind } : { err: error };

export async function readingOutcome<T>(
  dataType: string,
  logger: ReadingLogger,
  read: () => Promise<TimedReading<T> | undefined>,
): Promise<ReadingOutcome<T>> {
  try {
    const reading = await read();
    return reading?.status === 'fresh' ? { status: 'ready', data: reading.data } : { status: 'skipped' };
  } catch (error) {
    if (isNotCovered(error)) {
      return { status: 'skipped' };
    }
    logger.error({ dataType, ...failureDetails(error) }, 'notification reading failed');
    return { status: 'failed' };
  }
}
