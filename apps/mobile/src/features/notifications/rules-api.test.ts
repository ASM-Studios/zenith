import type { NotificationRule, NotificationRuleInput } from '@zenith/core';
import { expect, test, vi } from 'vitest';
import { createApiClient, type Fetch } from '../../api/client.ts';
import { createRulesApi } from './rules-api.ts';

const input: NotificationRuleInput = { kind: 'kp_at_least', threshold: 5, cooldownMinutes: 180, enabled: true };
const rule: NotificationRule = { ...input, id: 'r1', minSeverity: null, locationId: null };

function setup(response: Response) {
  const fetch = vi.fn<Fetch>(async () => response);
  const request = () => [fetch.mock.calls[0]?.[1].method, fetch.mock.calls[0]?.[0], fetch.mock.calls[0]?.[1].body];
  return { rules: createRulesApi(createApiClient({ getBaseUrl: () => '', fetch })), request };
}

test('lists the rules of the account', async () => {
  await expect(setup(Response.json({ rules: [rule] })).rules.list()).resolves.toEqual([rule]);
});

test('a new rule is posted and an existing one is put to its encoded id', async () => {
  const created = setup(Response.json({ rule }));
  const updated = setup(Response.json({ rule }));

  await expect(created.rules.save(null, input)).resolves.toEqual(rule);
  await updated.rules.save('r/1', input);
  expect(created.request()).toEqual(['POST', '/api/me/notification-rules', JSON.stringify(input)]);
  expect(updated.request()).toEqual(['PUT', '/api/me/notification-rules/r%2F1', JSON.stringify(input)]);
});

test('removes a rule by id', async () => {
  const { rules, request } = setup(new Response(null, { status: 204 }));

  await rules.remove('r1');
  expect(request().slice(0, 2)).toEqual(['DELETE', '/api/me/notification-rules/r1']);
});
