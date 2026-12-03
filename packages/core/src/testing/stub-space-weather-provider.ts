import type { ProviderError } from '../providers/errors.ts';
import {
  SPACE_WEATHER_DATA_METHODS,
  SPACE_WEATHER_DATA_TYPES,
  type SpaceWeatherDataMethod,
  type SpaceWeatherDataType,
  type SpaceWeatherProvider,
  type SpaceWeatherQuery,
} from '../space-weather/index.ts';
import { pickDeclaredMethods } from './pick-declared-methods.ts';
import { createStubResponder } from './stub-response.ts';
import {
  stubAuroraGrid,
  stubHemisphericPower,
  stubKp,
  stubSolarFlares,
  stubSolarWind,
  stubSpaceWeatherAttribution,
} from './stub-space-weather-data.ts';

export interface StubSpaceWeatherProviderOptions {
  id?: string;
  dataTypes?: SpaceWeatherDataType[];
  error?: ProviderError;
}

type SpaceWeatherDataMethods = Required<Pick<SpaceWeatherProvider, SpaceWeatherDataMethod>>;

export function createStubSpaceWeatherProvider(options: StubSpaceWeatherProviderOptions = {}): SpaceWeatherProvider {
  const { id = 'stub', dataTypes = [...SPACE_WEATHER_DATA_TYPES], error } = options;
  const respond = createStubResponder<SpaceWeatherQuery>({ providerId: id, error });

  const methods: SpaceWeatherDataMethods = {
    getKp: respond(stubKp),
    getSolarWind: respond(stubSolarWind),
    getFlares: respond(stubSolarFlares),
    getAuroraGrid: respond(stubAuroraGrid),
    getHemisphericPower: respond(stubHemisphericPower),
  };

  return {
    id,
    attribution: stubSpaceWeatherAttribution,
    capabilities: { dataTypes: [...dataTypes] },
    ...pickDeclaredMethods(dataTypes, SPACE_WEATHER_DATA_METHODS, methods),
  };
}
