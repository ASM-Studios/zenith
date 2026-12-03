import { describe, expect, it } from 'vitest';
import { createStubSpaceWeatherProvider } from '../testing/index.ts';
import { offersSpaceWeatherDataType } from './availability.ts';

describe('offersSpaceWeatherDataType', () => {
  it('offers a data type the provider declares and implements', () => {
    expect(offersSpaceWeatherDataType(createStubSpaceWeatherProvider(), 'kp')).toBe(true);
  });

  it('refuses a data type the provider does not declare', () => {
    const provider = createStubSpaceWeatherProvider({ dataTypes: ['kp'] });

    expect(offersSpaceWeatherDataType(provider, 'flares')).toBe(false);
  });

  it('refuses a declared data type without its method', () => {
    const { getKp: _omitted, ...provider } = createStubSpaceWeatherProvider();

    expect(offersSpaceWeatherDataType(provider, 'kp')).toBe(false);
  });
});
