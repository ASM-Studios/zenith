import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { client, db } from '../../src/db/index.ts';
import { city } from '../../src/db/schema/index.ts';
import { importCities } from '../../src/modules/cities/cities.import.ts';
import { loadRegions } from '../../src/modules/cities/cities.regions.ts';
import { admin1Fixture, citiesFixture, cityLine, resetCities } from '../helpers/cities.ts';

beforeEach(resetCities);

afterAll(() => client.end());

describe('importCities', () => {
  it('stores every valid line and skips the malformed ones', async () => {
    expect(await importCities(citiesFixture)).toEqual({ changed: 6, skipped: 1 });
    expect(await db.$count(city)).toBe(6);
  });

  it('stores the region name of the admin1 code', async () => {
    await importCities(citiesFixture, await loadRegions(admin1Fixture));

    const [munich] = await db.select().from(city).where(eq(city.geonameId, 2867714));
    expect(munich?.region).toBe('Bavaria');
  });

  it('stores a null region when the admin1 code is unknown', async () => {
    await importCities(citiesFixture, new Map([['FR.11', 'Île-de-France']]));

    const [munich] = await db.select().from(city).where(eq(city.geonameId, 2867714));
    const [paris] = await db.select().from(city).where(eq(city.geonameId, 2988507));
    expect(munich?.region).toBeNull();
    expect(paris?.region).toBe('Île-de-France');
  });

  it('stores a null region when the city has no admin1 code', async () => {
    const file = join(await mkdtemp(join(tmpdir(), 'cities-')), 'cities500.txt');
    await writeFile(file, cityLine({ admin1: '' }));

    await importCities(file, await loadRegions(admin1Fixture));

    const [munich] = await db.select().from(city).where(eq(city.geonameId, 2867714));
    expect(munich?.region).toBeNull();
  });

  it('changes nothing when run a second time', async () => {
    const regions = await loadRegions(admin1Fixture);
    await importCities(citiesFixture, regions);
    const before = await db.select().from(city).orderBy(city.geonameId);

    expect(await importCities(citiesFixture, regions)).toEqual({ changed: 0, skipped: 1 });
    expect(await db.select().from(city).orderBy(city.geonameId)).toEqual(before);
  });

  it('updates a city whose data differs from the dump', async () => {
    await importCities(citiesFixture);
    await db.update(city).set({ population: 1 }).where(eq(city.geonameId, 2988507));

    expect(await importCities(citiesFixture)).toEqual({ changed: 1, skipped: 1 });
    const [paris] = await db.select().from(city).where(eq(city.geonameId, 2988507));
    expect(paris?.population).toBe(2138551);
  });

  it('imports a dump larger than one batch', async () => {
    const rows = Array.from({ length: 1000 }, (_, index) =>
      cityLine({ id: String(index + 1), name: `Town ${index}`, asciiName: `Town ${index}` }),
    );
    const file = join(await mkdtemp(join(tmpdir(), 'cities-')), 'cities500.txt');
    await writeFile(file, rows.join('\n'));

    expect(await importCities(file)).toEqual({ changed: 1000, skipped: 0 });
    expect(await db.$count(city)).toBe(1000);
  });
});
