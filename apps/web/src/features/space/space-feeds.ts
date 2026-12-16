import { HemisphericPowerSchema, KpSchema, SolarFlareSchema, SolarWindSchema } from '@zenith/core';
import { z } from 'zod';
import { fetchSpaceReading } from './space-reading.ts';

export const kpPath = '/api/space-weather/kp';
export const solarWindPath = '/api/space-weather/solar-wind';
export const flaresPath = '/api/space-weather/flares';
export const hemisphericPowerPath = '/api/space-weather/hemispheric-power';

export const loadKp = () => fetchSpaceReading(kpPath, KpSchema);
export const loadSolarWind = () => fetchSpaceReading(solarWindPath, SolarWindSchema);
export const loadFlares = () => fetchSpaceReading(flaresPath, z.array(SolarFlareSchema));
export const loadHemisphericPower = () => fetchSpaceReading(hemisphericPowerPath, HemisphericPowerSchema);
