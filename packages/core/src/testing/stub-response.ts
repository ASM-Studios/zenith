import { ProviderTimeoutError, type ProviderError } from '../providers/errors.ts';

export interface StubResponseOptions<Query> {
  providerId: string;
  error?: ProviderError;
  assertSupported?: (query: Query) => void;
}

export function createStubResponder<Query extends { signal?: AbortSignal }>(options: StubResponseOptions<Query>) {
  const { providerId, error, assertSupported } = options;

  return function respond<T>(data: T): (query: Query) => Promise<T> {
    return async (query) => {
      if (query.signal?.aborted) {
        throw new ProviderTimeoutError(providerId, 'request aborted', {
          cause: query.signal.reason,
        });
      }
      assertSupported?.(query);
      if (error) {
        throw error;
      }
      return structuredClone(data);
    };
  };
}
