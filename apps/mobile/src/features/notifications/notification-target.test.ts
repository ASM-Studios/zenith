import { expect, test } from 'vitest';
import { notificationTarget } from './notification-target.ts';

test.each([
  ['kp_at_least', 'Space'],
  ['indicator_at_least', 'Space'],
  ['warning_at_least', 'Home'],
])('a %s notification opens %s', (kind, target) => {
  expect(notificationTarget({ kind })).toBe(target);
});

test.each([undefined, null, 'kp', {}, { kind: 'moon' }, { kind: 3 }])(
  'a notification with the payload %j opens Space',
  (data) => {
    expect(notificationTarget(data)).toBe('Space');
  },
);
