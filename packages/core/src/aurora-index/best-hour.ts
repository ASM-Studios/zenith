import type { IndicatorHour } from './indicator-hour.ts';

export function bestHour(hours: readonly IndicatorHour[]): IndicatorHour | null {
  let best: IndicatorHour | null = null;
  for (const hour of hours) {
    if (hour.visibilityPercent !== null && hour.visibilityPercent > (best?.visibilityPercent ?? 0)) {
      best = hour;
    }
  }
  return best;
}
