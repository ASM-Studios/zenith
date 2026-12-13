import { describe, expect, it } from 'vitest';
import { moonBrightness, sunBrightness, urbanBrightness } from './sky-brightness.ts';

describe('sunBrightness', () => {
  it('is zero from nautical twilight down', () => {
    expect(sunBrightness(-12)).toBe(0);
    expect(sunBrightness(-30)).toBe(0);
  });

  it('is one when the Sun is at or above the horizon', () => {
    expect(sunBrightness(0)).toBe(1);
    expect(sunBrightness(45)).toBe(1);
  });

  it('grows with the square of the twilight depth', () => {
    expect(sunBrightness(-6)).toBeCloseTo(0.25, 10);
  });
});

describe('moonBrightness', () => {
  it('is zero while the Moon is below the horizon', () => {
    expect(moonBrightness(-5, 1)).toBe(0);
    expect(moonBrightness(0, 1)).toBe(0);
  });

  it('is zero for a new Moon at any altitude', () => {
    expect(moonBrightness(60, 0)).toBe(0);
  });

  it('is the illuminated fraction at the zenith', () => {
    expect(moonBrightness(90, 0.6)).toBeCloseTo(0.6, 10);
  });

  it('is half the illuminated fraction at 30 degrees', () => {
    expect(moonBrightness(30, 1)).toBeCloseTo(0.5, 10);
  });
});

describe('urbanBrightness', () => {
  it('is zero under a dark sky', () => {
    expect(urbanBrightness(0)).toBe(0);
  });

  it('is one half when the artificial sky equals the natural one', () => {
    expect(urbanBrightness(1)).toBe(0.5);
  });

  it('approaches one in a bright city', () => {
    expect(urbanBrightness(1000)).toBeGreaterThan(0.99);
  });
});
