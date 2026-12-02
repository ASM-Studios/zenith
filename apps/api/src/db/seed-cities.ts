import { fileURLToPath } from 'node:url';
import { downloadCities } from '../modules/cities/cities.download.ts';
import { importCities } from '../modules/cities/cities.import.ts';
import { client } from './index.ts';

const dataDirectory = process.env.GEONAMES_DIR ?? fileURLToPath(new URL('../../../../data/geonames', import.meta.url));

try {
  const file = process.argv[2] ?? process.env.CITIES_FILE ?? (await downloadCities(dataDirectory));
  const { changed, skipped } = await importCities(file);
  console.log(`Cities imported: ${changed} changed, ${skipped} skipped`);
} finally {
  await client.end();
}
