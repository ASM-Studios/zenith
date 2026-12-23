import type { WeatherFetch } from '@zenith/weather';

export const API_TIMEOUT_MS = 5000;

export function withTimeout(inner: typeof fetch, timeoutMs: number = API_TIMEOUT_MS): WeatherFetch {
  return async (input) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await inner(input, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };
}
