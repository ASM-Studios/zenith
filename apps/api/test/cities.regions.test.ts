import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadRegions } from '../src/modules/cities/cities.regions.ts';
import { admin1Fixture } from './helpers/cities.ts';

describe('loadRegions', () => {
  it('maps each country and admin1 key to the region name', async () => {
    const regions = await loadRegions(admin1Fixture);

    expect(regions.get('DE.02')).toBe('Bavaria');
    expect(regions.get('FR.11')).toBe('Île-de-France');
    expect(regions.get('CA.10')).toBe('Quebec');
  });

  it('skips the malformed lines', async () => {
    const regions = await loadRegions(admin1Fixture);

    expect(regions.size).toBe(6);
  });

  it('returns an empty map for an empty file', async () => {
    const file = join(await mkdtemp(join(tmpdir(), 'admin1-')), 'admin1.txt');
    await writeFile(file, '');

    expect((await loadRegions(file)).size).toBe(0);
  });
});
