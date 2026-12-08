import { describe, expect, it } from 'vitest';
import { zoneOfGeocode } from './geocodes.ts';

describe('zoneOfGeocode', () => {
  it('takes an EMMA_ID as the zone', () => {
    expect(zoneOfGeocode('EMMA_ID', 'FR045')).toBe('FR045');
  });

  it.each([
    ['NUTS3', 'FR534', 'FR045'],
    ['WARNCELLID', '909184999', 'DE056'],
  ])('maps the %s code %s to its EMMA zone', (type, value, zone) => {
    expect(zoneOfGeocode(type, value)).toBe(zone);
  });

  it('gives no zone for an unknown code or code type', () => {
    expect(zoneOfGeocode('NUTS3', 'XX999')).toBeNull();
    expect(zoneOfGeocode('POSTCODE', '86000')).toBeNull();
  });
});
