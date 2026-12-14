import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Fetch } from './client.ts';
import { ApiError } from './api-error.ts';
import { createRule, fetchRules, removeRule, ruleErrorCode, updateRule } from './notification-rules.ts';
import type { NotificationRule } from './notification-rules.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

const kpRule: NotificationRule = {
  id: 'r1',
  kind: 'kp_at_least',
  threshold: 5,
  minSeverity: null,
  locationId: null,
  cooldownMinutes: 180,
  enabled: true,
};

const warningRule: NotificationRule = {
  id: 'r2',
  kind: 'warning_at_least',
  threshold: null,
  minSeverity: 'severe',
  locationId: 'l1',
  cooldownMinutes: 60,
  enabled: false,
};

function stub(response: Response) {
  const fetch = vi.fn<Fetch>(async () => response);
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

describe('notification rules api', () => {
  test('fetchRules returns the rules of the account', async () => {
    stub(Response.json({ rules: [kpRule, warningRule] }));

    await expect(fetchRules()).resolves.toEqual([kpRule, warningRule]);
  });

  test('fetchRules rejects an answer that is not a list of rules', async () => {
    stub(Response.json({ rules: [{ id: 'r1', kind: 'unknown' }] }));

    await expect(fetchRules()).rejects.toThrow('rules');
  });

  test('fetchRules rejects an answer that is not an object', async () => {
    stub(Response.json(null));

    await expect(fetchRules()).rejects.toThrow('rules');
  });

  test('createRule posts the input and returns the created rule', async () => {
    const fetch = stub(Response.json({ rule: kpRule }, { status: 201 }));

    await expect(
      createRule({ kind: 'kp_at_least', threshold: 5, cooldownMinutes: 180, enabled: true }),
    ).resolves.toEqual(kpRule);
    expect(fetch.mock.calls[0]?.[1].method).toBe('POST');
    expect(fetch.mock.calls[0]?.[1].body).toBe(
      '{"kind":"kp_at_least","threshold":5,"cooldownMinutes":180,"enabled":true}',
    );
  });

  test('updateRule puts to the encoded id', async () => {
    const fetch = stub(Response.json({ rule: warningRule }));

    await expect(
      updateRule('r/2', {
        kind: 'warning_at_least',
        minSeverity: 'severe',
        locationId: 'l1',
        cooldownMinutes: 60,
        enabled: false,
      }),
    ).resolves.toEqual(warningRule);
    expect(fetch).toHaveBeenCalledWith('/api/me/notification-rules/r%2F2', expect.objectContaining({ method: 'PUT' }));
  });

  test('removeRule deletes by id', async () => {
    const fetch = stub(new Response(null, { status: 204 }));

    await removeRule('r1');
    expect(fetch).toHaveBeenCalledWith('/api/me/notification-rules/r1', expect.objectContaining({ method: 'DELETE' }));
  });

  test('ruleErrorCode reads the error code of the body', () => {
    const error = new ApiError('POST', '/api/me/notification-rules', 409, '{"error":"rule_limit_reached"}');

    expect(ruleErrorCode(error)).toBe('rule_limit_reached');
  });

  test('ruleErrorCode returns undefined for a body without error code', () => {
    const error = new ApiError('POST', '/api/me/notification-rules', 500, 'not json');

    expect(ruleErrorCode(error)).toBeUndefined();
    expect(ruleErrorCode(new Error('network'))).toBeUndefined();
  });

  test('createRule rejects an answer without a rule', async () => {
    stub(Response.json({ rule: { id: 'r1' } }, { status: 201 }));

    await expect(
      createRule({ kind: 'kp_at_least', threshold: 5, cooldownMinutes: 180, enabled: true }),
    ).rejects.toThrow('must be a rule');
  });
});
