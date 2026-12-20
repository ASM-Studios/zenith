import type { DesignTokens } from './tokens.ts';

function declarations(values: Record<string, string | number>, indent: string, prefix = '', unit = ''): string {
  return Object.entries(values)
    .map(([name, value]) => `${indent}--${prefix}${name}: ${value}${unit};`)
    .join('\n');
}

export function renderCss({ colors, spacing, radius }: DesignTokens): string {
  return [
    ':root {',
    '  color-scheme: light dark;',
    declarations(colors.light, '  '),
    declarations(spacing, '  ', 'space-', 'px'),
    declarations(radius, '  ', 'radius-', 'px'),
    '}',
    '',
    '@media (prefers-color-scheme: dark) {',
    '  :root {',
    declarations(colors.dark, '    '),
    '  }',
    '}',
    '',
  ].join('\n');
}
