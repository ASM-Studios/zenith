export interface DataSource {
  name: string;
  url: string;
  license: string;
  licenseUrl?: string;
  attribution: string;
  notices?: readonly string[];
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
    licenseUrl: 'https://data.norge.no/nlod/en/2.0',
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
    name: 'MeteoAlarm (EUMETNET)',
    url: 'https://meteoalarm.org',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'MeteoAlarm, data provided by EUMETNET members',
  },
  {
    name: 'NOAA Space Weather Prediction Center',
    url: 'https://www.swpc.noaa.gov',
    license: 'US Government work, public domain (no copyright)',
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
    name: 'GeoNames',
    url: 'https://www.geonames.org',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'City data: GeoNames, CC BY 4.0',
  },
  {
    name: 'Natural Earth',
    url: 'https://www.naturalearthdata.com',
    license: 'public domain',
    attribution: 'Made with Natural Earth',
  },
  {
    name: 'Department outlines (IGN Admin Express)',
    url: 'https://github.com/gregoiredavid/france-geojson',
    license: 'Licence Ouverte 2.0',
    licenseUrl: 'https://www.etalab.gouv.fr/licence-ouverte-open-licence/',
    attribution: 'Source: IGN Admin Express',
  },
  {
    name: 'Country outlines (Natural Earth)',
    url: 'https://www.naturalearthdata.com',
    license: 'public domain',
    attribution: 'Made with Natural Earth',
  },
  {
    name: 'Yale Bright Star Catalogue, 5th revised edition (BSC5)',
    url: 'https://cdsarc.cds.unistra.fr/viz-bin/cat/V/50',
    license: 'public domain',
    attribution: 'Star data: Yale Bright Star Catalogue, 5th revised edition (Hoffleit & Warren, 1991)',
  },
  {
    name: 'Constellation lines (dcf21)',
    url: 'https://github.com/dcf21/constellation-stick-figures',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'Constellation lines: Dominic Ford (dcf21), CC BY 4.0',
    notices: ['Lines modified for Zenith: Serpens merged and segments without a catalogued star dropped.'],
  },
  {
    name: 'VIIRS nighttime lights (EOG)',
    url: 'https://eogdata.mines.edu/products/vnl/',
    license: 'CC BY 4.0',
    licenseUrl: 'https://eogdata.mines.edu/files/EOG_products_CC_License.pdf',
    attribution:
      'Nighttime lights: Earth Observation Group, Colorado School of Mines (Elvidge et al., 2021), CC BY 4.0',
    notices: [
      'This product was made utilizing VIIRS Nighttime Lights (VNL) data produced by the Earth Observation Group, Payne Institute for Public Policy, Colorado School of Mines.',
      'The light pollution grid is derived from this data and modified.',
    ],
  },
  {
    name: 'Skyglow model (Duriscoe et al. 2018)',
    url: 'https://doi.org/10.1016/j.jqsrt.2018.04.028',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'Skyglow model: Duriscoe et al. (2018), CC BY 4.0',
  },
  {
    name: 'Natural Earth land polygons',
    url: 'https://www.naturalearthdata.com',
    license: 'public domain',
    attribution: 'Made with Natural Earth',
  },
];
