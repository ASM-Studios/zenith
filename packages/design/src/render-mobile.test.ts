import { expect, test } from 'vitest';
import { renderMobileTokens } from './render-mobile.ts';
import { parseTokens } from './tokens.ts';

const tokens = parseTokens({
  spacing: { '4': 4 },
  radius: { full: 999 },
  colors: { light: { 'text-primary': '#111111' }, dark: { 'text-primary': '#eeeeee' } },
});

test('renderMobileTokens camel-cases color names per mode', () => {
  const source = renderMobileTokens(tokens);
  expect(source).toContain('export const lightColors = {\n  textPrimary: "#111111",');
  expect(source).toContain('export const darkColors = {\n  textPrimary: "#eeeeee",');
});

test('renderMobileTokens exports spacing and radius as numbers', () => {
  const source = renderMobileTokens(tokens);
  expect(source).toContain('space4: 4,');
  expect(source).toContain('full: 999,');
});
