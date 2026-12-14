import { http, HttpResponse } from 'msw';
import { z } from 'zod';
import { EXPO_PUSH_URL } from '../../src/modules/notifications/expo.client.ts';

const messagesSchema = z.array(z.object({ to: z.string(), title: z.string(), body: z.string() }));

type Messages = z.infer<typeof messagesSchema>;

export function recordingExpoHandler(options: { errorFor?: Record<string, string> } = {}) {
  const requests: Messages[] = [];
  const handler = http.post(EXPO_PUSH_URL, async ({ request }) => {
    const messages = messagesSchema.parse(await request.json());
    requests.push(messages);
    return HttpResponse.json({
      data: messages.map((message) => {
        const error = options.errorFor?.[message.to];
        return error ? { status: 'error', message: error, details: { error } } : { status: 'ok', id: message.to };
      }),
    });
  });
  return { handler, requests };
}

export const expoDownHandler = http.post(EXPO_PUSH_URL, () => new HttpResponse(null, { status: 503 }));
