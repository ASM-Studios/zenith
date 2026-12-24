import { ApiError } from '../../api/api-error.ts';

export const rulesLoadFailure = 'The rules could not be loaded. Try again.';

const limitReached = 'You reached the limit of 20 rules.';
const saveFailed = 'The rules could not be saved. Try again.';

function errorCode(body: string): unknown {
  try {
    const data: unknown = JSON.parse(body);
    return typeof data === 'object' && data !== null && 'error' in data ? data.error : undefined;
  } catch {
    return undefined;
  }
}

export function rulesSaveFailure(error: unknown): string {
  return error instanceof ApiError && errorCode(error.body) === 'rule_limit_reached' ? limitReached : saveFailed;
}
