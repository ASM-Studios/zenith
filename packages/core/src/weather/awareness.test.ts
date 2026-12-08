import { describe, expect, it } from 'vitest';
import { alertTypeOfAwarenessType, parseAwarenessLevel } from './awareness.ts';

describe('parseAwarenessLevel', () => {
  it('reads the colour of an EUMETNET awareness level', () => {
    expect(parseAwarenessLevel('1; green; Minor')).toBe('green');
    expect(parseAwarenessLevel('2; yellow; Moderate')).toBe('yellow');
    expect(parseAwarenessLevel('3; orange; Severe')).toBe('orange');
    expect(parseAwarenessLevel('4; red; Extreme')).toBe('red');
  });

  it('ignores the case and spacing of the colour', () => {
    expect(parseAwarenessLevel('2;  Yellow ;Moderate')).toBe('yellow');
  });

  it('gives null for a level it cannot read', () => {
    expect(parseAwarenessLevel('2; purple; Moderate')).toBeNull();
    expect(parseAwarenessLevel('yellow')).toBeNull();
    expect(parseAwarenessLevel('')).toBeNull();
  });
});

describe('alertTypeOfAwarenessType', () => {
  it.each([
    ['1; Wind', 'wind'],
    ['2; snow-ice', 'snow-ice'],
    ['3; Thunderstorm', 'thunderstorm'],
    ['4; Fog', 'fog'],
    ['5; high-temperature', 'heat'],
    ['6; low-temperature', 'cold'],
    ['7; coastalevent', 'coastal'],
    ['8; forest-fire', 'forest-fire'],
    ['9; avalanches', 'avalanche'],
    ['10; Rain', 'rain'],
    ['12; flooding', 'flood'],
    ['13; rain-flood', 'flood'],
  ])('maps "%s" to %s by its code', (value, type) => {
    expect(alertTypeOfAwarenessType(value)).toBe(type);
  });

  it('maps unlisted and unreadable codes to other', () => {
    expect(alertTypeOfAwarenessType('14; Marine-Hazard')).toBe('other');
    expect(alertTypeOfAwarenessType('15; Drought')).toBe('other');
    expect(alertTypeOfAwarenessType('Wind')).toBe('other');
    expect(alertTypeOfAwarenessType('')).toBe('other');
  });
});
