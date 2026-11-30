import { api } from './api.ts';

const keepBody = (data: unknown) => data;

export function fetchAccountExport(): Promise<unknown> {
  return api.get('/api/me/export', keepBody);
}
