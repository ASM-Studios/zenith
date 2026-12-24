import names from './data/constellation-names.json' with { type: 'json' };

export type ConstellationCode = keyof typeof names;

export const CONSTELLATION_NAMES = names;

const codes: ReadonlySet<string> = new Set(Object.keys(names));

export const isConstellationCode = (code: string): code is ConstellationCode => codes.has(code);
