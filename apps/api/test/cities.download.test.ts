import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { citiesArchiveUrl, citiesFileName, downloadCities } from '../src/modules/cities/cities.download.ts';
import { buildZip } from './helpers/zip.ts';

const tempDirectory = () => mkdtemp(join(tmpdir(), 'geonames-'));

const answering = (body: Buffer, status = 200) =>
  vi.fn<(url: string) => Promise<Response>>(async () => new Response(new Uint8Array(body), { status }));

describe('downloadCities', () => {
  it('downloads the GeoNames archive and writes the unzipped file', async () => {
    const directory = join(await tempDirectory(), 'nested');
    const fetchArchive = answering(buildZip(citiesFileName, 'line one\n'));

    const file = await downloadCities(directory, fetchArchive);

    expect(fetchArchive).toHaveBeenCalledWith(citiesArchiveUrl);
    expect(file).toBe(join(directory, citiesFileName));
    expect(await readFile(file, 'utf8')).toBe('line one\n');
  });

  it('keeps the file already downloaded and does not call the network', async () => {
    const directory = await tempDirectory();
    await writeFile(join(directory, citiesFileName), 'cached\n');
    const fetchArchive = answering(Buffer.alloc(0));

    const file = await downloadCities(directory, fetchArchive);

    expect(fetchArchive).not.toHaveBeenCalled();
    expect(await readFile(file, 'utf8')).toBe('cached\n');
  });

  it('fails without writing a file when GeoNames answers with an error', async () => {
    const directory = await tempDirectory();

    await expect(downloadCities(directory, answering(Buffer.alloc(0), 503))).rejects.toThrow('status 503');
    await expect(readFile(join(directory, citiesFileName))).rejects.toThrow(/ENOENT/);
  });
});
