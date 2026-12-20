import { HemisphericPowerSchema, KpSchema, SolarFlareSchema, SolarWindSchema } from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';
import {
  flaresContent,
  hemisphericPowerContent,
  kpContent,
  solarWindContent,
  type PanelContent,
} from './space-content.ts';
import type { SpaceReading } from './reading-state.ts';
import { fetchSpaceReading } from './space-reading.ts';

export type SpacePanelSpec = {
  id: string;
  title: string;
  load: (api: Pick<ApiClient, 'get'>) => Promise<SpaceReading<PanelContent>>;
};

function panel<T>(
  id: string,
  title: string,
  path: string,
  schema: { parse(data: unknown): T },
  toContent: (data: T) => PanelContent,
): SpacePanelSpec {
  return {
    id,
    title,
    load: async (api) => {
      const reading = await fetchSpaceReading(api, path, schema);
      return { ...reading, data: toContent(reading.data) };
    },
  };
}

const flareList = {
  parse(data: unknown) {
    if (!Array.isArray(data)) {
      throw new TypeError('invalid flares response');
    }
    return data.map((flare) => SolarFlareSchema.parse(flare));
  },
};

export const spacePanels: readonly SpacePanelSpec[] = [
  panel('kp', 'Geomagnetic activity (Kp)', '/api/space-weather/kp', KpSchema, kpContent),
  panel('solar-wind', 'Solar wind', '/api/space-weather/solar-wind', SolarWindSchema, solarWindContent),
  panel('flares', 'Solar flares', '/api/space-weather/flares', flareList, flaresContent),
  panel(
    'power',
    'Auroral power',
    '/api/space-weather/hemispheric-power',
    HemisphericPowerSchema,
    hemisphericPowerContent,
  ),
];
