import type { BetterAuthOptions } from 'better-auth';

export function authAdvancedOptions(nodeEnv: string): BetterAuthOptions['advanced'] {
  return { disableOriginCheck: false, useSecureCookies: nodeEnv === 'production' };
}
