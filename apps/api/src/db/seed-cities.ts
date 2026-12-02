import { importCities } from '../modules/cities/cities.import.ts';
import { client } from './index.ts';

const file = process.argv[2] ?? process.env.CITIES_FILE;

try {
  if (!file) throw new Error('Pass the path of cities500.txt as argument or in CITIES_FILE');
  const { changed, skipped } = await importCities(file);
  console.log(`Cities imported: ${changed} changed, ${skipped} skipped`);
} finally {
  await client.end();
}
