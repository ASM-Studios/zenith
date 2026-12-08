import { ProviderTimeoutError } from '@zenith/core';

export function untilAborted<T>(promise: Promise<T>, providerId: string, signal?: AbortSignal): Promise<T> {
  if (!signal) {
    return promise;
  }
  return new Promise((resolve, reject) => {
    const abort = () => reject(new ProviderTimeoutError(providerId, 'request aborted', { cause: signal.reason }));
    if (signal.aborted) {
      abort();
      return;
    }
    signal.addEventListener('abort', abort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
  });
}
