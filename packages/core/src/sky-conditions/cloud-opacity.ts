const LOW_WEIGHT = 0.7;
const MID_WEIGHT = 0.2;
const HIGH_WEIGHT = 0.1;

export interface CloudLayersPercent {
  low: number | null;
  mid: number | null;
  high: number | null;
}

export function cloudOpacity({ low, mid, high }: CloudLayersPercent): number | null {
  if (low === null || mid === null || high === null) {
    return null;
  }
  return (LOW_WEIGHT * low + MID_WEIGHT * mid + HIGH_WEIGHT * high) / 100;
}
