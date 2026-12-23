import { roundedScore } from '../sky-conditions/score-rounding.ts';
import { skyVisibility, type SkyVisibilityInput } from './sky-visibility.ts';

export interface AuroraIndexInput extends SkyVisibilityInput {
  probabilityPercent: number;
}

export function auroraIndex(input: AuroraIndexInput): number {
  return roundedScore(skyVisibility(input) * input.probabilityPercent);
}
