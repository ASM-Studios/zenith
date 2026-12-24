import { expect, test } from 'vitest';
import { pushProjectId } from './push-config.ts';

test('reads the project id of the app config before the one of the build', () => {
  expect(
    pushProjectId({ expoConfig: { extra: { eas: { projectId: ' app ' } } }, easConfig: { projectId: 'eas' } }),
  ).toBe('app');
  expect(pushProjectId({ expoConfig: {}, easConfig: { projectId: 'eas' } })).toBe('eas');
});

test.each([
  {},
  { expoConfig: null, easConfig: null },
  { easConfig: { projectId: ' ' } },
  { easConfig: { projectId: 7 } },
])('has no project id with %j', (config) => {
  expect(pushProjectId(config)).toBeNull();
});
