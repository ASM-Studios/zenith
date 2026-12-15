export type MoonPhase =
  | 'new'
  | 'waxing-crescent'
  | 'first-quarter'
  | 'waxing-gibbous'
  | 'full'
  | 'waning-gibbous'
  | 'last-quarter'
  | 'waning-crescent';

const NEW_BELOW = 0.03;
const FULL_ABOVE = 0.97;
const QUARTER_FROM = 0.45;
const QUARTER_TO = 0.55;

export function moonPhase(fraction: number, waxing: boolean): MoonPhase {
  if (fraction < NEW_BELOW) return 'new';
  if (fraction > FULL_ABOVE) return 'full';
  if (fraction >= QUARTER_FROM && fraction <= QUARTER_TO) return waxing ? 'first-quarter' : 'last-quarter';
  if (fraction < QUARTER_FROM) return waxing ? 'waxing-crescent' : 'waning-crescent';
  return waxing ? 'waxing-gibbous' : 'waning-gibbous';
}
