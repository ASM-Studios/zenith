import { describe, expect, it } from 'vitest';
import { androidVersion } from './version.mjs';

describe('androidVersion', () => {
  it('derives the version name and code from a release tag', () => {
    expect(androidVersion('v1.4.2')).toEqual({ versionName: '1.4.2', versionCode: 1_004_002 });
    expect(androidVersion('v0.0.1')).toEqual({ versionName: '0.0.1', versionCode: 1 });
  });

  it('gives a higher code to every later version', () => {
    const codes = ['v0.0.999', 'v0.1.0', 'v0.999.999', 'v1.0.0', 'v1.0.1', 'v2.0.0'].map(
      (tag) => androidVersion(tag).versionCode,
    );
    expect(codes).toEqual([...new Set(codes)].toSorted((a, b) => a - b));
  });

  it.each([
    '',
    '1.4.2',
    'v1.4',
    'v1.4.2.3',
    'v01.4.2',
    'v1.4.2-rc.1',
    'v1.4.2+5',
    ' v1.4.2',
    'v1.4.2\n',
    'v1.4.2\nsigned=true',
    'v1.4.2; id',
    'ci-screenshots',
    undefined,
  ])('rejects the malformed tag %j', (tag) => {
    expect(() => androidVersion(tag)).toThrow('is not vMAJOR.MINOR.PATCH');
  });

  it('rejects a minor or patch number that would overlap the next version', () => {
    expect(() => androidVersion('v1.1000.0')).toThrow('above 999');
    expect(() => androidVersion('v1.0.1000')).toThrow('above 999');
  });

  it('accepts only codes that Android allows', () => {
    expect(androidVersion('v2100.0.0').versionCode).toBe(2_100_000_000);
    expect(() => androidVersion('v2100.0.1')).toThrow('outside 1 to 2100000000');
    expect(() => androidVersion('v0.0.0')).toThrow('outside 1 to 2100000000');
  });
});
