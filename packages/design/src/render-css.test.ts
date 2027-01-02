import { expect, test } from 'vitest';
import { renderCss } from './render-css.ts';
import { parseTokens } from './tokens.ts';

const tokens = parseTokens({
  spacing: { '4': 4 },
  radius: { full: 999 },
  colors: { light: { 'text-primary': '#111111' }, dark: { 'text-primary': '#eeeeee' } },
});

test('renderCss puts light colors on root and dark colors in the dark media query', () => {
  const css = renderCss(tokens);
  expect(css).toContain(':root {\n  color-scheme: light dark;\n  --text-primary: #111111;');
  expect(css).toContain('@media (prefers-color-scheme: dark) {\n  :root {\n    --text-primary: #eeeeee;');
});

test('renderCss writes spacing and radius in pixels with their group prefix', () => {
  const css = renderCss(tokens);
  expect(css).toContain('--space-4: 4px;');
  expect(css).toContain('--radius-full: 999px;');
});
