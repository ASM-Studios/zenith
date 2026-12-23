import type { WeatherCondition } from '@zenith/core';
import { formatInstant } from '../space/space-format.ts';

export function formatTemperature(celsius: number): string {
  return `${Math.round(celsius)} °C`;
}

export function formatDegrees(celsius: number): string {
  return `${Math.round(celsius)}°`;
}

export function formatUpdatedAt(updatedAt: Date): string {
  return `${formatInstant(updatedAt.toISOString())} UTC`;
}

export function conditionLabel(condition: WeatherCondition): string {
  const spaced = condition.replaceAll('-', ' ');
  return `${spaced.charAt(0).toUpperCase()}${spaced.slice(1)}`;
}

export function formatDay(date: string): string {
  return new Intl.DateTimeFormat('en', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}
