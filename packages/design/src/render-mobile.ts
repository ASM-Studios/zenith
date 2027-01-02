import { camelCase } from './names.ts';
import type { DesignTokens } from './tokens.ts';

function objectLiteral(name: string, values: Record<string, string | number>, prefix = ''): string {
  const lines = Object.entries(values).map(([key, value]) => `  ${camelCase(prefix + key)}: ${JSON.stringify(value)},`);
  return `export const ${name} = {\n${lines.join('\n')}\n} as const;\n`;
}

export function renderMobileTokens({ colors, spacing, radius }: DesignTokens): string {
  return [
    objectLiteral('lightColors', colors.light),
    objectLiteral('darkColors', colors.dark),
    objectLiteral('spacing', spacing, 'space-'),
    objectLiteral('radius', radius),
  ].join('\n');
}
