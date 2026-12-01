import { declaresMethod } from '../providers/declared-method.ts';
import type { SpaceWeatherDataType } from './data-types.ts';
import { SPACE_WEATHER_DATA_METHODS, type SpaceWeatherProvider } from './provider.ts';

export function offersSpaceWeatherDataType(provider: SpaceWeatherProvider, dataType: SpaceWeatherDataType): boolean {
  return declaresMethod(provider, dataType, SPACE_WEATHER_DATA_METHODS);
}
