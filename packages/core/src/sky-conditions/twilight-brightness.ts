export function twilightBrightness(sunAltitude: number, darkDepthDegrees: number): number {
  const fraction = Math.min(1, Math.max(0, (sunAltitude + darkDepthDegrees) / darkDepthDegrees));
  return fraction ** 2;
}
