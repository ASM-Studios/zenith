import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, sentBody, stubApi } from '../../test/stub-api.ts';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const session = json(200, { session: {}, user: { name: 'Ada', email: 'ada@example.com', emailVerified: true } });
const abisko = { id: 'a1', name: 'Abisko', latitude: 68.35, longitude: 18.83 };
const kpRule = {
  id: 'r1',
  kind: 'kp_at_least',
  threshold: 5,
  minSeverity: null,
  locationId: null,
  cooldownMinutes: 180,
  enabled: true,
};
const rulesPath = '/api/me/notification-rules';

function stubRules(extra: Record<string, ReturnType<typeof json>> = {}, locations: unknown[] = [abisko]) {
  return stubApi({
    '/api/auth/get-session': session,
    'GET /api/me/locations': json(200, { locations }),
    [`GET ${rulesPath}`]: json(200, { rules: [kpRule] }),
    ...extra,
  });
}

describe('notification rules settings', () => {
  test('lists the rules of the account', async () => {
    stubRules();
    renderRoute('/en/settings');

    expect(await screen.findByText('Kp index at least')).toBeTruthy();
    expect(screen.getByText(/every 180 min/)).toBeTruthy();
  });

  test('adding a Kp rule posts it and shows it in the list', async () => {
    const created = { ...kpRule, id: 'r2', threshold: 7 };
    const fetch = stubRules({
      [`GET ${rulesPath}`]: json(200, { rules: [] }),
      [`POST ${rulesPath}`]: json(201, { rule: created }),
    });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Add a rule' }));
    fireEvent.change(screen.getByLabelText('Threshold'), { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText(/every 180 min/)).toBeTruthy();
    expect(sentBody(fetch, rulesPath)).toEqual({
      kind: 'kp_at_least',
      threshold: 7,
      cooldownMinutes: 180,
      enabled: true,
    });
  });

  test('a threshold out of range is refused before any request', async () => {
    const fetch = stubRules({ [`GET ${rulesPath}`]: json(200, { rules: [] }) });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Add a rule' }));
    fireEvent.change(screen.getByLabelText('Threshold'), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect((await screen.findAllByRole('alert')).length).toBeGreaterThan(0);
    expect(sentBody(fetch, rulesPath)).toBeUndefined();
  });

  test('the rule limit answer is explained', async () => {
    stubRules({
      [`GET ${rulesPath}`]: json(200, { rules: [] }),
      [`POST ${rulesPath}`]: json(409, { error: 'rule_limit_reached' }),
    });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Add a rule' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('You reached the limit of 20 rules.')).toBeTruthy();
  });

  test('switching a rule off puts it disabled', async () => {
    const fetch = stubRules({
      [`PUT ${rulesPath}/r1`]: json(200, { rule: { ...kpRule, enabled: false } }),
    });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('checkbox', { name: 'Enable the rule Kp index at least' }));

    await waitFor(() => expect(sentBody(fetch, `${rulesPath}/r1`)).toMatchObject({ enabled: false }));
  });

  test('removing a rule deletes it', async () => {
    stubRules({ [`DELETE ${rulesPath}/r1`]: () => new Response(null, { status: 204 }) });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Remove the rule Kp index at least' }));

    await waitFor(() => expect(screen.getByText('No rule yet.')).toBeTruthy());
  });

  test('without a favorite location only the Kp rule is offered', async () => {
    stubRules({ [`GET ${rulesPath}`]: json(200, { rules: [] }) }, []);
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Add a rule' }));

    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByText('Add a favorite location to create rules for a place.')).toBeTruthy();
  });

  test('editing a rule puts the new values', async () => {
    const fetch = stubRules({
      [`PUT ${rulesPath}/r1`]: json(200, { rule: { ...kpRule, threshold: 8 } }),
    });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    fireEvent.change(screen.getByLabelText('Threshold'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(sentBody(fetch, `${rulesPath}/r1`)).toMatchObject({ threshold: 8 }));
  });

  test('adding a warning rule posts the severity and the chosen place', async () => {
    const warning = {
      ...kpRule,
      id: 'r3',
      kind: 'warning_at_least',
      threshold: null,
      minSeverity: 'severe',
      locationId: 'a1',
    };
    const fetch = stubRules({
      [`GET ${rulesPath}`]: json(200, { rules: [] }),
      [`POST ${rulesPath}`]: json(201, { rule: warning }),
    });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Add a rule' }));
    fireEvent.change(screen.getByLabelText('Condition'), { target: { value: 'warning_at_least' } });
    fireEvent.change(screen.getByLabelText('Minimum severity'), { target: { value: 'severe' } });
    fireEvent.change(screen.getByLabelText('Place'), { target: { value: 'a1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText(/Severe Abisko/)).toBeTruthy();
    expect(sentBody(fetch, rulesPath)).toEqual({
      kind: 'warning_at_least',
      minSeverity: 'severe',
      locationId: 'a1',
      cooldownMinutes: 180,
      enabled: true,
    });
  });

  test('an indicator rule needs a place before it is sent', async () => {
    const fetch = stubRules({ [`GET ${rulesPath}`]: json(200, { rules: [] }) });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Add a rule' }));
    fireEvent.change(screen.getByLabelText('Condition'), { target: { value: 'indicator_at_least' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(sentBody(fetch, rulesPath)).toBeUndefined();
  });

  test('cancelling the form closes it without a request', async () => {
    const fetch = stubRules();
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Add a rule' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('button', { name: 'Add a rule' })).toBeTruthy();
    expect(sentBody(fetch, rulesPath)).toBeUndefined();
  });

  test('a rules list that cannot be loaded shows an error', async () => {
    stubRules({ [`GET ${rulesPath}`]: json(500, {}) });
    renderRoute('/en/settings');

    expect(await screen.findByText('The rules could not be loaded. Try again.')).toBeTruthy();
  });

  test('a rejected save shows a generic error and keeps the form open', async () => {
    stubRules({ [`PUT ${rulesPath}/r1`]: json(500, {}) });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('The rules could not be saved. Try again.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy();
  });

  test('a rule created disabled and with a longer cooldown keeps both choices', async () => {
    const fetch = stubRules({
      [`GET ${rulesPath}`]: json(200, { rules: [] }),
      [`POST ${rulesPath}`]: json(201, { rule: { ...kpRule, enabled: false, cooldownMinutes: 60 } }),
    });
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Add a rule' }));
    fireEvent.change(screen.getByLabelText('Minutes between two notifications'), { target: { value: '60' } });
    fireEvent.click(screen.getByLabelText('Enabled'));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(sentBody(fetch, rulesPath)).toMatchObject({ cooldownMinutes: 60, enabled: false }));
  });

  test('the save button is disabled while the rule is being saved', async () => {
    const pending = Promise.withResolvers<Response>();
    stubRules({ [`GET ${rulesPath}`]: json(200, { rules: [] }) });
    const answer = vi.mocked(fetch).getMockImplementation();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string, init: RequestInit) =>
        init.method === 'POST' ? pending.promise : (answer?.(input, init) ?? new Response('', { status: 404 })),
      ),
    );
    renderRoute('/en/settings');

    fireEvent.click(await screen.findByRole('button', { name: 'Add a rule' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' }).hasAttribute('disabled')).toBe(true));
    pending.resolve(Response.json({ rule: kpRule }, { status: 201 }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Save' })).toBeNull());
  });
});
