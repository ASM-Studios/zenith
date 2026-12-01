import { ProviderUnsupportedError, type ProviderError } from '../providers/errors.ts';
import {
  isCovered,
  WEATHER_DATA_METHODS,
  WEATHER_DATA_TYPES,
  type Coverage,
  type WeatherDataMethod,
  type WeatherDataType,
  type WeatherProvider,
  type WeatherQuery,
} from '../weather/index.ts';
import { pickDeclaredMethods } from './pick-declared-methods.ts';
import { createStubResponder } from './stub-response.ts';
import {
  stubAirQuality,
  stubAlerts,
  stubAttribution,
  stubCurrentConditions,
  stubDailyForecast,
  stubHourlyForecast,
  stubPollen,
} from './stub-weather-data.ts';

export interface StubWeatherProviderOptions {
  id?: string;
  coverage?: Coverage;
  dataTypes?: WeatherDataType[];
  error?: ProviderError;
}

type WeatherDataMethods = Required<Pick<WeatherProvider, WeatherDataMethod>>;

export function createStubWeatherProvider(options: StubWeatherProviderOptions = {}): WeatherProvider {
  const { id = 'stub', coverage = { kind: 'global' }, dataTypes = [...WEATHER_DATA_TYPES], error } = options;

  const respond = createStubResponder<WeatherQuery>({
    providerId: id,
    error,
    assertSupported: (query) => {
      if (!isCovered(coverage, query.location)) {
        throw new ProviderUnsupportedError(id, 'location outside coverage');
      }
    },
  });

  const methods: WeatherDataMethods = {
    getCurrent: respond(stubCurrentConditions),
    getHourly: respond(stubHourlyForecast),
    getDaily: respond(stubDailyForecast),
    getAirQuality: respond(stubAirQuality),
    getPollen: respond(stubPollen),
    getAlerts: respond(stubAlerts),
  };

  return {
    id,
    attribution: stubAttribution,
    capabilities: { coverage, dataTypes: [...dataTypes] },
    ...pickDeclaredMethods(dataTypes, WEATHER_DATA_METHODS, methods),
  };
}
