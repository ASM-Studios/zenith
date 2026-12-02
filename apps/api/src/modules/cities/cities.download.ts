import { existsSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readFirstZipEntry } from '../../lib/zip.ts';

export const citiesArchiveUrl = 'https://download.geonames.org/export/dump/cities500.zip';
export const citiesFileName = 'cities500.txt';

export async function downloadCities(directory: string, fetchArchive: (url: string) => Promise<Response> = fetch) {
  const file = join(directory, citiesFileName);
  if (existsSync(file)) return file;

  const response = await fetchArchive(citiesArchiveUrl);
  if (!response.ok) throw new Error(`GeoNames download failed with status ${response.status}`);

  await mkdir(directory, { recursive: true });
  const partial = `${file}.part`;
  await writeFile(partial, readFirstZipEntry(Buffer.from(await response.arrayBuffer())));
  await rename(partial, file);
  return file;
}
