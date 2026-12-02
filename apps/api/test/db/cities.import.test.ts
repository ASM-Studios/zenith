import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { client, db } from '../../src/db/index.ts';
import { city } from '../../src/db/schema/index.ts';
import { importCities } from '../../src/modules/cities/cities.import.ts';
import { citiesFixture, cityLine, resetCities } from '../helpers/cities.ts';

beforeEach(resetCities);

afterAll(() => client.end());

describe('importCities', () => {
  it('stores every valid line and skips the malformed ones', async () => {
    expect(await importCities(citiesFixture)).toEqual({ changed: 6, skipped: 1 });
    expect(await db.$count(city)).toBe(6);
  });

  it('changes nothing when run a second time', async () => {
    await importCities(citiesFixture);
    const before = await db.select().from(city).orderBy(city.geonameId);

    expect(await importCities(citiesFixture)).toEqual({ changed: 0, skipped: 1 });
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
