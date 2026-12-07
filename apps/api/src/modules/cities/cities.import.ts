import { getTableColumns, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { city } from '../../db/schema/index.ts';
import { fileLines } from '../../lib/file-lines.ts';
import { admin1Key } from './cities.admin1.ts';
import { parseCityLine, type CityRow } from './cities.parse.ts';

const batchSize = 1000;

function withRegion(row: CityRow, regions: ReadonlyMap<string, string>): CityRow {
  const region = row.admin1 ? regions.get(admin1Key(row.countryCode, row.admin1)) : undefined;
  return { ...row, region: region ?? null };
}

const { geonameId, ...mutable } = getTableColumns(city);
const columns = Object.values(mutable);
const excluded = (column: (typeof columns)[number]) => sql.raw(`excluded."${column.name}"`);
const tuple = (items: ReturnType<typeof sql.raw>[] | typeof columns) => sql`(${sql.join(items, sql`, `)})`;

async function upsertBatch(rows: CityRow[]) {
  const changed = await db
    .insert(city)
    .values(rows)
    .onConflictDoUpdate({
      target: geonameId,
      set: Object.fromEntries(Object.entries(mutable).map(([key, column]) => [key, excluded(column)])),
      setWhere: sql`${tuple(columns)} IS DISTINCT FROM ${tuple(columns.map(excluded))}`,
    })
    .returning({ id: city.geonameId });
  return changed.length;
}

export async function importCities(file: string, regions: ReadonlyMap<string, string> = new Map()) {
  const lines = fileLines(file);
  let batch: CityRow[] = [];
  const totals = { changed: 0, skipped: 0 };

  const flush = async () => {
    if (batch.length === 0) return;
    totals.changed += await upsertBatch(batch);
    batch = [];
  };

  for await (const line of lines) {
    const parsed = parseCityLine(line);
    if (!parsed) {
      totals.skipped += 1;
      continue;
    }
    batch.push(withRegion(parsed, regions));
    if (batch.length === batchSize) await flush();
  }
  await flush();
  return totals;
}
