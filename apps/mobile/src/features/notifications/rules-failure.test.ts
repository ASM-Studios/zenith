import { expect, test } from 'vitest';
import { ApiError } from '../../api/api-error.ts';
import { rulesSaveFailure } from './rules-failure.ts';

const refusal = (body: string) => new ApiError('POST', '/api/me/notification-rules', 409, body);

test('the rule limit of the server is explained', () => {
  expect(rulesSaveFailure(refusal('{"error":"rule_limit_reached"}'))).toBe('You reached the limit of 20 rules.');
});

test.each([refusal('not json'), refusal('null'), refusal('{"error":"other"}'), new TypeError('offline')])(
  'any other failure asks to try again',
  (error) => {
    expect(rulesSaveFailure(error)).toBe('The rules could not be saved. Try again.');
  },
);
