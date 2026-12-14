import { z } from 'zod';

export const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
export const EXPO_BATCH_SIZE = 100;
const REQUEST_TIMEOUT_MS = 15_000;

export interface PushMessage {
  to: string;
  title: string;
  body: string;
}

export interface PushTicket {
  token: string;
  ok: boolean;
  deviceNotRegistered: boolean;
}

export interface ExpoClient {
  send(messages: readonly PushMessage[]): Promise<PushTicket[]>;
}

const responseSchema = z.object({
  data: z.array(
    z.union([
      z.object({ status: z.literal('ok') }),
      z.object({ status: z.literal('error'), details: z.object({ error: z.string().optional() }).optional() }),
    ]),
  ),
});

export class ExpoPushError extends Error {
  override name = 'ExpoPushError';
}

export function createExpoClient(options: { accessToken?: string } = {}): ExpoClient {
  const headers: Record<string, string> = { 'content-type': 'application/json', accept: 'application/json' };
  if (options.accessToken) {
    headers.authorization = `Bearer ${options.accessToken}`;
  }

  async function sendBatch(batch: readonly PushMessage[]): Promise<PushTicket[]> {
    const response = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(batch),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new ExpoPushError(`Expo push API answered ${response.status}`);
    }
    const parsed = responseSchema.safeParse(await response.json());
    if (!parsed.success || parsed.data.data.length !== batch.length) {
      throw new ExpoPushError('Expo push API answered with an unexpected body');
    }
    const { data } = parsed.data;
    return batch.map((message, index) => {
      const ticket = data[index];
      return {
        token: message.to,
        ok: ticket?.status === 'ok',
        deviceNotRegistered: ticket?.status === 'error' && ticket.details?.error === 'DeviceNotRegistered',
      };
    });
  }

  return {
    async send(messages) {
      const batches = Array.from({ length: Math.ceil(messages.length / EXPO_BATCH_SIZE) }, (_, index) =>
        messages.slice(index * EXPO_BATCH_SIZE, (index + 1) * EXPO_BATCH_SIZE),
      );
      return (await Promise.all(batches.map(sendBatch))).flat();
    },
  };
}
