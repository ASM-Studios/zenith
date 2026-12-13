export function formatDecimal(value: number, maximumFractionDigits = 1): string {
  return new Intl.NumberFormat('en', { maximumFractionDigits }).format(value);
}

export function formatInstant(instant: string): string {
  return new Intl.DateTimeFormat('en', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(new Date(instant));
}
