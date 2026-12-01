import { z } from 'zod';
import type { ProviderAttribution } from '../weather/provider.ts';
import type { AuroraGrid } from './aurora-grid.ts';
import { SpaceWeatherDataTypeSchema, type SpaceWeatherDataType } from './data-types.ts';
import type { SolarFlare } from './flare.ts';
import type { HemisphericPower } from './hemispheric-power.ts';
import type { Kp } from './kp.ts';
import type { SolarWind } from './solar-wind.ts';

export const SpaceWeatherProviderCapabilitiesSchema = z.object({
  dataTypes: z.array(SpaceWeatherDataTypeSchema).min(1),
});

export type SpaceWeatherProviderCapabilities = z.infer<typeof SpaceWeatherProviderCapabilitiesSchema>;

export interface SpaceWeatherQuery {
  signal?: AbortSignal;
}

export interface SpaceWeatherProvider {
  readonly id: string;
  readonly attribution: ProviderAttribution;
  readonly capabilities: SpaceWeatherProviderCapabilities;
  readonly getKp?: (query: SpaceWeatherQuery) => Promise<Kp>;
  readonly getSolarWind?: (query: SpaceWeatherQuery) => Promise<SolarWind>;
  readonly getFlares?: (query: SpaceWeatherQuery) => Promise<SolarFlare[]>;
  readonly getAuroraGrid?: (query: SpaceWeatherQuery) => Promise<AuroraGrid>;
  readonly getHemisphericPower?: (query: SpaceWeatherQuery) => Promise<HemisphericPower>;
}

export const SPACE_WEATHER_DATA_METHODS = {
  kp: 'getKp',
  solarWind: 'getSolarWind',
  flares: 'getFlares',
  auroraGrid: 'getAuroraGrid',
  hemisphericPower: 'getHemisphericPower',
} as const satisfies Record<SpaceWeatherDataType, keyof SpaceWeatherProvider>;

export type SpaceWeatherDataMethod = (typeof SPACE_WEATHER_DATA_METHODS)[SpaceWeatherDataType];
