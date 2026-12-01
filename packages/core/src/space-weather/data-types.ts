import { z } from 'zod';

export const SPACE_WEATHER_DATA_TYPES = ['kp', 'solarWind', 'flares', 'auroraGrid', 'hemisphericPower'] as const;

export const SpaceWeatherDataTypeSchema = z.enum(SPACE_WEATHER_DATA_TYPES);

export type SpaceWeatherDataType = z.infer<typeof SpaceWeatherDataTypeSchema>;
