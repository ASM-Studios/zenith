import { describe, expect, test } from 'vitest';
import { temperatureHue } from './temperature-hue.ts';

describe('temperature hue', () => {
  test('is blue at 0 °C, green at 15 °C and red at 30 °C', () => {
    expect(temperatureHue(0)).toBe(240);
    expect(temperatureHue(15)).toBe(120);
    expect(temperatureHue(30)).toBe(0);
  });

  test('clamps temperatures below 0 °C and above 30 °C', () => {
    expect(temperatureHue(-10)).toBe(240);
    expect(temperatureHue(45)).toBe(0);
  });

  test('gets warmer as the temperature rises', () => {
    const hues = [0, 10, 20, 30].map(temperatureHue);
    for (let index = 1; index < hues.length; index += 1) {
      expect(hues[index]).toBeLessThan(hues[index - 1] ?? Infinity);
    }
  });
});
