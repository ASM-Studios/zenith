import { expect, test } from 'vitest';
import { parseTokens } from './tokens.ts';

const valid = {
  spacing: { '2': 2 },
  radius: { sm: 8 },
  colors: { light: { page: '#ffffff' }, dark: { page: '#000000' } },
};

test('parseTokens accepts a snapshot with matching light and dark colors', () => {
  expect(parseTokens(valid).colors.dark.page).toBe('#000000');
});

test('parseTokens rejects a color that is not a lowercase hex value', () => {
  expect(() => parseTokens({ ...valid, colors: { light: { page: 'white' }, dark: { page: '#000000' } } })).toThrow(
    'must match pattern',
  );
});

test('parseTokens rejects a dark set that misses a light color', () => {
  expect(() =>
    parseTokens({ ...valid, colors: { light: { page: '#ffffff', card: '#ffffff' }, dark: { page: '#000000' } } }),
  ).toThrow('same colors');
});
