import { zenithApiContractVersion } from '@zenith/core';
import { defaultFetch } from '../api/client.ts';
import type { Fetch } from '../api/client.ts';

export type InstanceCheck =
  | { status: 'ok' }
  | { status: 'unreachable' }
  | { status: 'outdated' }
  | { status: 'not-zenith' }
  | { status: 'incompatible'; apiVersion: number };

export type RefusedCheck = Exclude<InstanceCheck, { status: 'ok' }>;

type CheckOptions = { fetch?: Fetch; timeoutMs?: number };

type Get = (path: string) => Promise<Response>;

export async function checkInstance(
  url: string,
  { fetch = defaultFetch, timeoutMs = 5000 }: CheckOptions = {},
): Promise<InstanceCheck> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const get: Get = (path) =>
    fetch(`${url}${path}`, { method: 'GET', headers: { accept: 'application/json' }, signal: controller.signal });
  try {
    return await judgeInstance(get);
  } catch {
    return { status: 'unreachable' };
  } finally {
    clearTimeout(timer);
  }
}

async function judgeInstance(get: Get): Promise<InstanceCheck> {
  const response = await get('/api/instance');
  if (response.status === 404) {
    return (await answersPong(get)) ? { status: 'outdated' } : { status: 'not-zenith' };
  }
  if (!response.ok) {
    return { status: 'not-zenith' };
  }
  const apiVersion = parseApiVersion(await response.json().catch(() => null));
  if (apiVersion === null) {
    return { status: 'not-zenith' };
  }
  return apiVersion === zenithApiContractVersion ? { status: 'ok' } : { status: 'incompatible', apiVersion };
}

async function answersPong(get: Get): Promise<boolean> {
  try {
    const response = await get('/ping');
    return response.ok && (await response.text()).trim() === 'pong';
  } catch {
    return false;
  }
}

function parseApiVersion(data: unknown): number | null {
  if (
    typeof data === 'object' &&
    data !== null &&
    'service' in data &&
    data.service === 'zenith' &&
    'apiVersion' in data &&
    typeof data.apiVersion === 'number'
  ) {
    return data.apiVersion;
  }
  return null;
}
