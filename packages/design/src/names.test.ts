import { expect, test } from 'vitest';
import { camelCase } from './names.ts';

test('camelCase joins kebab segments and keeps digits', () => {
  expect(camelCase('text-primary')).toBe('textPrimary');
  expect(camelCase('source-1')).toBe('source1');
  expect(camelCase('page')).toBe('page');
});
