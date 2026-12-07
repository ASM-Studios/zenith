import { existsSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readFirstZipEntry } from '../../lib/zip.ts';

export const citiesArchiveUrl = 'https://download.geonames.org/export/dump/cities500.zip';
export const citiesFileName = 'cities500.txt';
export const admin1Url = 'https://download.geonames.org/export/dump/admin1CodesASCII.txt';
export const admin1FileName = 'admin1CodesASCII.txt';

type Fetcher = (url: string) => Promise<Response>;

async function downloadToFile(
  directory: string,
  fileName: string,
  url: string,
  fetchFile: Fetcher,
  toContent: (body: Buffer) => Buffer,
) {
  const file = join(directory, fileName);
  if (existsSync(file)) return file;

  const response = await fetchFile(url);
  if (!response.ok) throw new Error(`GeoNames download failed with status ${response.status}`);

  await mkdir(directory, { recursive: true });
  const partial = `${file}.part`;
  await writeFile(partial, toContent(Buffer.from(await response.arrayBuffer())));
  await rename(partial, file);
  return file;
}

export const downloadCities = (directory: string, fetchArchive: Fetcher = fetch) =>
  downloadToFile(directory, citiesFileName, citiesArchiveUrl, fetchArchive, readFirstZipEntry);

export const downloadAdmin1 = (directory: string, fetchFile: Fetcher = fetch) =>
  downloadToFile(directory, admin1FileName, admin1Url, fetchFile, (body) => body);
