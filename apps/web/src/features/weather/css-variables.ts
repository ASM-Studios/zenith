import type { CSSProperties } from 'react';

export function cssVariables(variables: Record<`--${string}`, string | number>): CSSProperties {
  return variables;
}
