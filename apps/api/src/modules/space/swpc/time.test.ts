import { describe, expect, it } from 'vitest';
import { SwpcTimeSchema } from './time.ts';

describe('SwpcTimeSchema', () => {
  it.each(['2026-12-01T15:00:00', '2026-12-01T15:00:00Z'])('reads %s as UTC', (time) => {
    expect(SwpcTimeSchema.parse(time)).toBe('2026-12-01T15:00:00Z');
  });

  it('rejects a value that is not a date and time', () => {
    expect(SwpcTimeSchema.safeParse('2026-12-01').success).toBe(false);
  });
});
