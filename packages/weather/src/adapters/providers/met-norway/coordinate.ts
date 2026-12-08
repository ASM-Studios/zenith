const COORDINATE_DECIMALS = 4;

export function coordinate(value: number): string {
  return String(Number(value.toFixed(COORDINATE_DECIMALS)));
}
