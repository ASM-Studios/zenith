import { describe, expect, it } from 'vitest';
import { authAdvancedOptions } from './auth.advanced.ts';

describe('authAdvancedOptions', () => {
  it('forces Secure session cookies in production', () => {
    expect(authAdvancedOptions('production')).toEqual({ disableOriginCheck: false, useSecureCookies: true });
  });

  it.each(['development', 'test'])('leaves cookies to the auth URL scheme in %s', (nodeEnv) => {
    expect(authAdvancedOptions(nodeEnv)?.useSecureCookies).toBe(false);
  });
});
