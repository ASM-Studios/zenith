import { DrizzleQueryError } from 'drizzle-orm';
import { pino } from 'pino';

const keptCauseFields = new Set(['code', 'constraint_name', 'table_name', 'column_name']);

function safeCause(cause: unknown): Record<string, unknown> | undefined {
  if (typeof cause !== 'object' || cause === null) {
    return undefined;
  }
  return Object.fromEntries(Object.entries(cause).filter(([field]) => keptCauseFields.has(field)));
}

export function safeError(error: unknown): unknown {
  if (error instanceof DrizzleQueryError) {
    return { type: 'DrizzleQueryError', query: error.query, cause: safeCause(error.cause) };
  }
  return error instanceof Error ? pino.stdSerializers.err(error) : error;
}
