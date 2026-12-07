export type CountryCode = string;

export interface City {
  id: number;
  name: string;
  asciiName: string;
  country: CountryCode;
  region: string | null;
  latitude: number;
  longitude: number;
  population: number;
}
