import { isCovered } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { DEPARTMENT_COVERAGE, locateDepartment } from '../src/adapters/providers/meteo-france-vigilance/departments.ts';

describe('locateDepartment', () => {
  it.each([
    ['Paris', 48.8566, 2.3522, '75'],
    ['Marseille', 43.2965, 5.3698, '13'],
    ['Strasbourg', 48.5734, 7.7521, '67'],
    ['Ajaccio', 41.9192, 8.7386, '2A'],
    ['Bastia', 42.6973, 9.4509, '2B'],
  ])('places %s in department %s', (_name, latitude, longitude, code) => {
    expect(locateDepartment({ latitude, longitude })).toBe(code);
  });

  it('places a point just off a simplified coast in the nearest department', () => {
    expect(locateDepartment({ latitude: 48.36, longitude: -4.79 })).toBe('29');
  });

  it('places no point farther than the shore tolerance', () => {
    expect(locateDepartment({ latitude: 48.36, longitude: -4.85 })).toBeNull();
  });

  it('places no point outside France', () => {
    expect(locateDepartment({ latitude: 46.2044, longitude: 6.1432 })).toBeNull();
    expect(locateDepartment({ latitude: 45.5, longitude: -2.5 })).toBeNull();
  });
});

describe('DEPARTMENT_COVERAGE', () => {
  it('covers the 96 metropolitan departments and not their neighbours', () => {
    expect(DEPARTMENT_COVERAGE.kind === 'regions' && DEPARTMENT_COVERAGE.regions).toHaveLength(96);
    expect(isCovered(DEPARTMENT_COVERAGE, { latitude: 48.36, longitude: -4.85 })).toBe(true);
    expect(isCovered(DEPARTMENT_COVERAGE, { latitude: 51.5, longitude: -0.12 })).toBe(false);
    expect(isCovered(DEPARTMENT_COVERAGE, { latitude: 50.85, longitude: 4.35 })).toBe(false);
  });
});
