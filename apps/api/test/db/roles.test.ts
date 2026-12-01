import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { readFileSync } from 'node:fs';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { postgresImage } from '../env.ts';
import { migrateDatabase } from '../helpers/migrate-db.ts';

const roles = {
  POSTGRES_MIGRATE_USER: 'zenith_migrate',
  POSTGRES_MIGRATE_PASSWORD: 'migrate-secret',
  POSTGRES_APP_USER: 'zenith_app',
  POSTGRES_APP_PASSWORD: 'app-secret',
};

const rolesScript = readFileSync(new URL('../../src/db/roles.sql', import.meta.url), 'utf8');

let container: StartedPostgreSqlContainer;
let app: postgres.Sql;

function urlFor(user: string, password: string) {
  const url = new URL(container.getConnectionUri());
  url.username = user;
  url.password = password;
  return url.href;
}

async function applyRoles(env: Record<string, string>) {
  const psql = `printf '%s' "$ROLES_SQL" | psql -q -U ${container.getUsername()} -d ${container.getDatabase()}`;
  const result = await container.exec(['sh', '-c', psql], { env: { ...env, ROLES_SQL: rolesScript } });
  expect({ exitCode: result.exitCode, output: result.output }).toMatchObject({ exitCode: 0 });
}

beforeAll(async () => {
  container = await new PostgreSqlContainer(postgresImage).start();
  await applyRoles(roles);
  await migrateDatabase(urlFor(roles.POSTGRES_MIGRATE_USER, roles.POSTGRES_MIGRATE_PASSWORD));
  app = postgres(urlFor(roles.POSTGRES_APP_USER, roles.POSTGRES_APP_PASSWORD), { max: 1, onnotice: () => {} });
}, 120_000);

afterAll(async () => {
  await app?.end();
  await container?.stop();
});

describe('database roles', () => {
  it('lets the app role read and write the application tables', async () => {
    await app`INSERT INTO "user" (id, name, email) VALUES ('u1', 'Ada', 'ada@example.com')`;
    await app`INSERT INTO location (user_id, name, latitude, longitude) VALUES ('u1', 'Paris', 48.85, 2.35)`;
    await app`UPDATE "user" SET name = 'Grace' WHERE id = 'u1'`;
    expect(await app`SELECT name FROM "user"`).toEqual([{ name: 'Grace' }]);
    await app`DELETE FROM "user" WHERE id = 'u1'`;
    expect(await app`SELECT count(*)::int AS rows FROM location`).toEqual([{ rows: 0 }]);
  });

  it.each([
    ['create a table', 'CREATE TABLE intruder (id int)'],
    ['alter a table', 'ALTER TABLE "user" ADD COLUMN intruder text'],
    ['drop a table', 'DROP TABLE "session"'],
    ['truncate a table', 'TRUNCATE "user" CASCADE'],
    ['read the migration journal', 'SELECT * FROM drizzle.__drizzle_migrations'],
    ['create a schema', 'CREATE SCHEMA intruder'],
  ])('refuses to let the app role %s', async (_action, statement) => {
    await expect(app.unsafe(statement)).rejects.toThrow(/permission denied|must be owner/);
  });

  it('rotates the passwords when the roles script runs again', async () => {
    await applyRoles({ ...roles, POSTGRES_APP_PASSWORD: 'rotated-secret' });
    const rotated = postgres(urlFor(roles.POSTGRES_APP_USER, 'rotated-secret'), { max: 1 });
    const stale = postgres(urlFor(roles.POSTGRES_APP_USER, roles.POSTGRES_APP_PASSWORD), { max: 1 });
    try {
      expect(await rotated`SELECT current_user AS role`).toEqual([{ role: 'zenith_app' }]);
      await expect(stale`SELECT 1`).rejects.toThrow(/password authentication failed/);
    } finally {
      await Promise.all([rotated.end(), stale.end()]);
    }
  });
});
