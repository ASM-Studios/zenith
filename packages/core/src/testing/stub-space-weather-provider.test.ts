import { describe, expect, it } from 'vitest';
import { ProviderQuotaError, ProviderTimeoutError } from '../providers/errors.ts';
import {
  AuroraGridSchema,
  HemisphericPowerSchema,
  KpSchema,
  SolarFlareSchema,
  SolarWindSchema,
  SpaceWeatherProviderCapabilitiesSchema,
} from '../space-weather/index.ts';
import { ProviderAttributionSchema } from '../weather/index.ts';
import { createStubSpaceWeatherProvider } from './stub-space-weather-provider.ts';

describe('createStubSpaceWeatherProvider', () => {
  it('returns data that matches the core schemas', async () => {
    const provider = createStubSpaceWeatherProvider();

    expect(KpSchema.parse(await provider.getKp?.({}))).toBeDefined();
    expect(SolarWindSchema.parse(await provider.getSolarWind?.({}))).toBeDefined();
    expect(SolarFlareSchema.array().parse(await provider.getFlares?.({}))).toHaveLength(1);
    expect(AuroraGridSchema.parse(await provider.getAuroraGrid?.({}))).toBeDefined();
    expect(HemisphericPowerSchema.parse(await provider.getHemisphericPower?.({}))).toBeDefined();
  });

  it('declares valid attribution and capabilities', () => {
    const provider = createStubSpaceWeatherProvider();

    expect(ProviderAttributionSchema.safeParse(provider.attribution).success).toBe(true);
    expect(SpaceWeatherProviderCapabilitiesSchema.safeParse(provider.capabilities).success).toBe(true);
  });

  it('exposes only the methods of its declared data types', () => {
    const provider = createStubSpaceWeatherProvider({ id: 'partial', dataTypes: ['kp'] });

    expect(provider.id).toBe('partial');
    expect(provider.getKp).toBeDefined();
    expect(provider.getFlares).toBeUndefined();
  });

  it('returns a copy that callers cannot use to alter later responses', async () => {
    const provider = createStubSpaceWeatherProvider();
    const first = await provider.getFlares?.({});
    first?.splice(0);

    expect(await provider.getFlares?.({})).toHaveLength(1);
  });

  it('rejects an aborted request as a timeout', async () => {
    const provider = createStubSpaceWeatherProvider();
    const signal = AbortSignal.abort(new Error('too slow'));

    await expect(provider.getKp?.({ signal })).rejects.toBeInstanceOf(ProviderTimeoutError);
  });

  it('rejects every call with the injected error', async () => {
    const quota = new ProviderQuotaError('stub', 'rate limited', { retryAfterSeconds: 30 });
    const provider = createStubSpaceWeatherProvider({ error: quota });

    await expect(provider.getKp?.({})).rejects.toBe(quota);
    await expect(provider.getSolarWind?.({})).rejects.toBe(quota);
  });
});
