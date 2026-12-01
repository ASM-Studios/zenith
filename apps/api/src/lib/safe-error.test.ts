import { DrizzleQueryError } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { safeError } from './safe-error.ts';

function postgresCause() {
  return Object.assign(new Error('invalid input syntax for type integer: "ada-secret"'), {
    code: '22P02',
    detail: 'Key (email)=(ada-secret) already exists.',
    constraint_name: 'user_email_unique',
  });
}

describe('safeError', () => {
  it('keeps the SQL text and the database code of a failed query', () => {
    const error = new DrizzleQueryError('select $1::int', ['ada-secret'], postgresCause());

    expect(safeError(error)).toEqual({
      type: 'DrizzleQueryError',
      query: 'select $1::int',
      cause: { code: '22P02', constraint_name: 'user_email_unique' },
    });
  });

  it('drops the bound values, messages, details and stack of a failed query', () => {
    const error = new DrizzleQueryError('select $1::int', ['ada-secret'], postgresCause());

    expect(JSON.stringify(safeError(error))).not.toContain('ada-secret');
  });

  it('logs a failed query without a database cause as its SQL text only', () => {
    const error = new DrizzleQueryError('select 1', []);

    expect(safeError(error)).toEqual({ type: 'DrizzleQueryError', query: 'select 1', cause: undefined });
  });

  it('serializes other errors with their message', () => {
    expect(safeError(new Error('boom'))).toMatchObject({ type: 'Error', message: 'boom' });
  });

  it('passes values that are not errors through', () => {
    expect(safeError('plain')).toBe('plain');
  });
});
