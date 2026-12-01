import { sql } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { client, db } from '../../src/db/index.ts';
import { createLogger } from '../../src/lib/logger.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';

const sentinel = 'SENTINEL-190';
const logLines: string[] = [];
const logger = createLogger({ level: 'info' }, { write: (line: string) => logLines.push(line) });
const app = buildTestApp({ logger });

app.get('/test/failing-query', async () => db.execute(sql`select ${sentinel}::int`));
app.post('/test/json', (_request, reply) => reply.send({ ok: true }));

beforeEach(() => {
  logLines.length = 0;
});

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('error handler', () => {
  it('a failing query answers a generic 500 with no SQL, stack or bound value', async () => {
    const response = await app.inject({ method: 'GET', url: '/test/failing-query' });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({ error: 'internal_error', requestId: expect.any(String) });
    expect(response.body).not.toMatch(/select|SENTINEL|\bat /i);
  });

  it('a failing query is logged with its request id and without the bound value', async () => {
    const response = await app.inject({ method: 'GET', url: '/test/failing-query' });
    const { requestId } = response.json<{ requestId: string }>();

    const failure = logLines.find((line) => line.includes('request failed'));

    expect(failure).toContain(requestId);
    expect(failure).toContain('select $1::int');
    expect(logLines.join('\n')).not.toContain(sentinel);
  });

  it('a client error keeps its status and message', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/test/json',
      headers: { 'content-type': 'application/json' },
      payload: '{',
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ statusCode: 400, error: 'Bad Request', message: expect.any(String) });
  });
});
