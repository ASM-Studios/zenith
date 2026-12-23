import { WEATHER_CONDITIONS } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { conditionIcon } from './condition-icons.ts';
import { iconShapes } from './icon-shapes.ts';

describe('condition icons', () => {
  it('maps every weather condition to a drawn icon', () => {
    const undrawn = WEATHER_CONDITIONS.filter((condition) => !(conditionIcon(condition) in iconShapes));
    expect(undrawn).toEqual([]);
  });

  it('uses the sun for clear skies and the sun behind a cloud for partial cover', () => {
    expect(conditionIcon('clear')).toBe('sun');
    expect(conditionIcon('mostly-clear')).toBe('cloud-sun');
    expect(conditionIcon('partly-cloudy')).toBe('cloud-sun');
  });

  it('groups the rain, sleet and snow variants on their own icons', () => {
    expect(conditionIcon('heavy-rain')).toBe('cloud-rain');
    expect(conditionIcon('rain-showers')).toBe('cloud-rain');
    expect(conditionIcon('freezing-rain')).toBe('cloud-sleet');
    expect(conditionIcon('snow-showers')).toBe('cloud-snow');
    expect(conditionIcon('thunderstorm')).toBe('cloud-lightning');
  });

  it('falls back to the cloud for a condition it does not know', () => {
    expect(conditionIcon('volcanic-ash')).toBe('cloud');
  });
});
