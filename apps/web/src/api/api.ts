import { createApiClient } from './client.ts';

export const apiBaseUrl = import.meta.env.VITE_API_URL ?? '';

export const api = createApiClient({ baseUrl: apiBaseUrl });
