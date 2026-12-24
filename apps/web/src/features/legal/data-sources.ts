export interface DataSource {
  name: string;
  url: string;
  license: string;
  licenseUrl: string;
  attribution: string;
}

export const dataSources: readonly DataSource[] = [
  {
    name: 'Open-Meteo',
    url: 'https://open-meteo.com',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'Weather data by Open-Meteo.com',
  },
  {
    name: 'MET Norway',
    url: 'https://api.met.no',
    license: 'NLOD 2.0 and CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'Data from MET Norway',
  },
  {
    name: 'Météo-France',
    url: 'https://portail-api.meteofrance.fr',
    license: 'Licence Ouverte Etalab 2.0',
    licenseUrl: 'https://www.etalab.gouv.fr/licence-ouverte-open-licence/',
    attribution: 'Source: Meteo-France',
  },
  {
    name: 'NOAA Space Weather Prediction Center',
    url: 'https://www.swpc.noaa.gov',
    license: 'Public domain (US Government work)',
    licenseUrl: 'https://www.weather.gov/disclaimer',
    attribution: 'Source: NOAA Space Weather Prediction Center',
  },
  {
    name: 'OpenStreetMap',
    url: 'https://www.openstreetmap.org',
    license: 'ODbL 1.0',
    licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
    attribution: '© OpenStreetMap contributors',
  },
  {
    name: 'RainViewer',
    url: 'https://www.rainviewer.com/',
    license: 'Free for personal, educational and small community use',
    licenseUrl: 'https://www.rainviewer.com/api.html',
    attribution: 'Weather data by RainViewer',
  },
  {
    name: 'EUMETSAT',
    url: 'https://www.eumetsat.int/',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'Contains modified EUMETSAT Meteosat data',
  },
];
