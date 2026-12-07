export const VIGILANCE_MAP_URL = 'https://public-api.meteofrance.fr/public/DPVigilance/v1/cartevigilance/encours';

export function vigilanceMapRequest(apiKey: string): { url: URL; headers: Record<string, string> } {
  return { url: new URL(VIGILANCE_MAP_URL), headers: { apikey: apiKey } };
}
