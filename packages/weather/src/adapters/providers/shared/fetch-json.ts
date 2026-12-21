import {
  ProviderInvalidResponseError,
  ProviderQuotaError,
  ProviderTimeoutError,
  ProviderUnavailableError,
  type ProviderError,
} from '@zenith/core';
import type { z } from 'zod';

interface FetchTextRequest {
  providerId: string;
  url: URL;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

interface FetchJsonRequest<Schema extends z.ZodType> extends FetchTextRequest {
  schema: Schema;
}

type JsonResponse<Data> = { modified: true; data: Data; headers: Headers } | { modified: false; headers: Headers };

function retryAfterSeconds(response: Response): number | undefined {
  const header = response.headers.get('retry-after') ?? '';
  return /^\d+$/.test(header) ? Number(header) : undefined;
}

function statusError(providerId: string, response: Response): ProviderError {
  const message = `HTTP ${response.status}`;
  const cause = new Error(message);
  if (response.status === 429) {
    return new ProviderQuotaError(providerId, message, { cause, retryAfterSeconds: retryAfterSeconds(response) });
  }
  if (response.status >= 500) {
    return new ProviderUnavailableError(providerId, message, { cause });
  }
  return new ProviderInvalidResponseError(providerId, message, { cause });
}

function transportError(providerId: string, cause: unknown, signal?: AbortSignal): ProviderError {
  if (signal?.aborted) {
    return new ProviderTimeoutError(providerId, 'request aborted', { cause });
  }
  return new ProviderUnavailableError(providerId, 'network error', { cause });
}

function parseJson(providerId: string, body: string): unknown {
  try {
    return JSON.parse(body);
  } catch (cause) {
    throw new ProviderInvalidResponseError(providerId, 'body is not JSON', { cause });
  }
}

async function send({ providerId, url, signal, headers }: FetchTextRequest): Promise<Response> {
  return fetch(url.href, { signal, headers }).catch((cause: unknown) => {
    throw transportError(providerId, cause, signal);
  });
}

async function readBody({ providerId, signal }: FetchTextRequest, response: Response): Promise<string> {
  if (!response.ok) {
    throw statusError(providerId, response);
  }
  return response.text().catch((cause: unknown) => {
    throw transportError(providerId, cause, signal);
  });
}

export async function fetchText(request: FetchTextRequest): Promise<string> {
  return readBody(request, await send(request));
}

export async function fetchJsonResponse<Schema extends z.ZodType>(
  request: FetchJsonRequest<Schema>,
): Promise<JsonResponse<z.output<Schema>>> {
  const { providerId, schema } = request;
  const response = await send(request);
  if (response.status === 304) {
    return { modified: false, headers: response.headers };
  }
  const body = await readBody(request, response);
  const parsed = schema.safeParse(parseJson(providerId, body));
  if (!parsed.success) {
    throw new ProviderInvalidResponseError(providerId, 'body does not match the expected shape', {
      cause: parsed.error,
    });
  }
  return { modified: true, data: parsed.data, headers: response.headers };
}

export async function fetchJson<Schema extends z.ZodType>(
  request: FetchJsonRequest<Schema>,
): Promise<z.output<Schema>> {
  const result = await fetchJsonResponse(request);
  if (!result.modified) {
    throw new ProviderInvalidResponseError(request.providerId, 'unexpected HTTP 304');
  }
  return result.data;
}
