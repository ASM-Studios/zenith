import type { JobDefinition } from './job.ts';

const EVERY_MS = 5 * 60_000;
const REQUEST_TIMEOUT_MS = 60_000;

export interface NotificationsJobOptions {
  apiUrl: string;
  token: string;
}

export function createNotificationsJob({ apiUrl, token }: NotificationsJobOptions): JobDefinition {
  return {
    name: 'notification-rules',
    everyMs: EVERY_MS,
    async run({ logger }) {
      const response = await fetch(new URL('/internal/notifications/evaluate', apiUrl), {
        method: 'POST',
        headers: { 'x-internal-token': token },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!response.ok) {
        throw new Error(`notification evaluation answered ${response.status}`);
      }
      const body: unknown = await response.json();
      logger.info({ body }, 'notification rules evaluated');
      return body;
    },
  };
}
