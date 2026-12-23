export function roundedScore(value: number): number {
  return Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;
}
