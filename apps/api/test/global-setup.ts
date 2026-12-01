import { PostgreSqlContainer } from '@testcontainers/postgresql';
import type { TestProject } from 'vitest/node';
import { postgresImage } from './env.ts';
import { migrateDatabase } from './helpers/migrate-db.ts';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

export default async function setup(project: TestProject) {
  const container = await new PostgreSqlContainer(postgresImage).start();
  const url = container.getConnectionUri();

  try {
    await migrateDatabase(url);
  } catch (error) {
    await container.stop();
    throw error;
  }

  project.provide('databaseUrl', url);

  return () => container.stop();
}
