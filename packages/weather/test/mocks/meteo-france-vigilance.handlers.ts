import { http, HttpResponse } from 'msw';
import vigilanceMap from '../fixtures/meteo-france-vigilance/map.json' with { type: 'json' };

export const vigilanceMapUrl = 'https://public-api.meteofrance.fr/public/DPVigilance/v1/cartevigilance/encours';

export const vigilanceMapHandler = http.get(vigilanceMapUrl, () => HttpResponse.json(vigilanceMap));

export function parisPhenomenonMap(phenomenonId: string | number, colorId: number) {
  const phenomenon = { phenomenon_id: phenomenonId, phenomenon_max_color_id: colorId, timelaps_items: [] };
  return {
    product: {
      periods: [
        {
          begin_validity_time: '2026-12-06T23:00:00Z',
          end_validity_time: '2026-12-07T23:00:00Z',
          timelaps: { domain_ids: [{ domain_id: '75', phenomenon_items: [phenomenon] }] },
        },
      ],
    },
  };
}
