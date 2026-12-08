import { ProviderTimeoutError, ProviderUnsupportedError } from '@zenith/core';
import { createStubWeatherProvider } from '@zenith/core/testing';
import { describe, expect, it } from 'vitest';
import { WeatherSourceError } from '../src/domain/errors.ts';
import { countCalls, failure, paris, weatherSetup } from '../src/testing/weather-setup.ts';

function refusing(id: string) {
  return createStubWeatherProvider({ id, error: new ProviderUnsupportedError(id, 'point outside its areas') });
}

describe('weather service when a source refuses the point', () => {
  it('answers with the next candidate in registration order', async () => {
    const { serviceWith } = weatherSetup();

    const reading = await serviceWith([refusing('national'), createStubWeatherProvider({ id: 'european' })]).get(
      'alerts',
      paris,
    );

    expect(reading).toMatchObject({ provider: { id: 'european' }, status: 'fresh' });
  });

  it('moves from a refusing preferred source to the registration order', async () => {
    const { serviceWith } = weatherSetup();

    const reading = await serviceWith([createStubWeatherProvider({ id: 'european' }), refusing('national')]).get(
      'alerts',
      paris,
      ['national'],
    );

    expect(reading.provider.id).toBe('european');
  });

  it('stops at the first source that answers', async () => {
    const { serviceWith } = weatherSetup();
    const national = countCalls(refusing('national'));
    const european = countCalls(createStubWeatherProvider({ id: 'european' }));

    await serviceWith([national.provider, european.provider]).get('alerts', paris, ['european', 'national']);

    expect(national.calls).toEqual([]);
    expect(european.calls).toEqual(['getAlerts']);
  });

  it('reports the last refusal as unsupported when every source refuses', async () => {
    const { serviceWith } = weatherSetup();

    const caught = await failure(serviceWith([refusing('national'), refusing('european')]).get('alerts', paris));

    expect(caught).toBeInstanceOf(WeatherSourceError);
    expect(caught).toMatchObject({ providerId: 'european', kind: 'unsupported' });
  });

  it('does not try the next source when the first one fails for another reason', async () => {
    const { serviceWith } = weatherSetup();
    const european = countCalls(createStubWeatherProvider({ id: 'european' }));
    const timingOut = createStubWeatherProvider({
      id: 'national',
      error: new ProviderTimeoutError('national', 'slow'),
    });

    const caught = await failure(
      serviceWith([timingOut, european.provider], { retry: { retries: 0 } }).get('alerts', paris),
    );

    expect(caught).toMatchObject({ providerId: 'national', kind: 'timeout' });
    expect(european.calls).toEqual([]);
  });
});
