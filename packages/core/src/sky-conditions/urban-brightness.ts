export function urbanBrightness(lightPollutionRatio: number): number {
  return lightPollutionRatio / (1 + lightPollutionRatio);
}
