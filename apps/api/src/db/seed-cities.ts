import { fileURLToPath } from 'node:url';
import { downloadAdmin1, downloadCities } from '../modules/cities/cities.download.ts';
import { importCities } from '../modules/cities/cities.import.ts';
import { loadRegions } from '../modules/cities/cities.regions.ts';
import { client } from './index.ts';

const dataDirectory = process.env.GEONAMES_DIR ?? fileURLToPath(new URL('../../../../data/geonames', import.meta.url));

try {
  const citiesFile = process.argv[2] ?? process.env.CITIES_FILE ?? (await downloadCities(dataDirectory));
  const admin1File = process.argv[3] ?? process.env.ADMIN1_FILE ?? (await downloadAdmin1(dataDirectory));
  const { changed, skipped } = await importCities(citiesFile, await loadRegions(admin1File));
  console.log(`Cities imported: ${changed} changed, ${skipped} skipped`);
} finally {
  await client.end();
}
