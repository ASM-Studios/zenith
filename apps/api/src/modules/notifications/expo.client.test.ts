import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../../../../test/msw-server.ts';
import { expoDownHandler, recordingExpoHandler } from '../../../test/mocks/expo.handlers.ts';
import { createExpoClient, EXPO_BATCH_SIZE, EXPO_PUSH_URL, ExpoPushError } from './expo.client.ts';

const message = (to: string) => ({ to, title: 'title', body: 'body' });

describe('createExpoClient', () => {
  it('returns one ticket per message, in order', async () => {
    const { handler } = recordingExpoHandler({ errorFor: { 'ExpoPushToken[b]': 'MessageRateExceeded' } });
    server.use(handler);

    const tickets = await createExpoClient().send([message('ExpoPushToken[a]'), message('ExpoPushToken[b]')]);

    expect(tickets).toEqual([
      { token: 'ExpoPushToken[a]', ok: true, deviceNotRegistered: false },
      { token: 'ExpoPushToken[b]', ok: false, deviceNotRegistered: false },
    ]);
  });

  it('flags tokens Expo reports as DeviceNotRegistered', async () => {
    const { handler } = recordingExpoHandler({ errorFor: { 'ExpoPushToken[gone]': 'DeviceNotRegistered' } });
    server.use(handler);

    const [ticket] = await createExpoClient().send([message('ExpoPushToken[gone]')]);

    expect(ticket).toMatchObject({ ok: false, deviceNotRegistered: true });
  });

  it('splits the messages into batches of 100', async () => {
    const { handler, requests } = recordingExpoHandler();
    server.use(handler);
    const messages = Array.from({ length: EXPO_BATCH_SIZE + 1 }, (_, index) => message(`ExpoPushToken[${index}]`));

    const tickets = await createExpoClient().send(messages);

    expect(requests.map((batch) => batch.length)).toEqual([EXPO_BATCH_SIZE, 1]);
    expect(tickets).toHaveLength(messages.length);
  });

  it('sends the access token as a bearer when configured', async () => {
    let authorization: string | null = null;
    server.use(
      http.post(EXPO_PUSH_URL, ({ request }) => {
        authorization = request.headers.get('authorization');
        return HttpResponse.json({ data: [{ status: 'ok' }] });
      }),
    );

    await createExpoClient({ accessToken: 'secret' }).send([message('ExpoPushToken[a]')]);

    expect(authorization).toBe('Bearer secret');
  });

  it('throws when Expo answers with an error status', async () => {
    server.use(expoDownHandler);

    await expect(createExpoClient().send([message('ExpoPushToken[a]')])).rejects.toThrow(ExpoPushError);
  });

  it('throws when Expo answers with fewer tickets than messages', async () => {
    server.use(http.post(EXPO_PUSH_URL, () => HttpResponse.json({ data: [] })));

    await expect(createExpoClient().send([message('ExpoPushToken[a]')])).rejects.toThrow(ExpoPushError);
  });
});
