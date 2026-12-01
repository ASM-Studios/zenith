export type AuthErrorKind = 'invalid-credentials' | 'email-not-verified' | 'untrusted-server' | 'network' | 'unknown';

export class AuthError extends Error {
  override name = 'AuthError';
  readonly kind: AuthErrorKind;

  constructor(kind: AuthErrorKind) {
    super(`authentication failed: ${kind}`);
    this.kind = kind;
  }
}

function errorCode(body: string): string {
  try {
    const data: unknown = JSON.parse(body);
    if (typeof data === 'object' && data !== null && 'code' in data && typeof data.code === 'string') {
      return data.code;
    }
  } catch {
    return '';
  }
  return '';
}

export function errorKindOf(status: number, body: string): AuthErrorKind {
  if (errorCode(body) === 'EMAIL_NOT_VERIFIED') {
    return 'email-not-verified';
  }
  if (errorCode(body) === 'INVALID_CALLBACK_URL') {
    return 'untrusted-server';
  }
  return status === 401 ? 'invalid-credentials' : 'unknown';
}

const messages: Record<AuthErrorKind, string> = {
  'invalid-credentials': 'Wrong email or password.',
  'email-not-verified': 'Confirm your email first. We sent you a new link.',
  'untrusted-server': 'This server does not trust the server URL set in the app.',
  network: 'Cannot reach the server. Check your connection.',
  unknown: 'Something went wrong. Try again.',
};

export function authErrorMessage(error: unknown): string {
  return messages[error instanceof AuthError ? error.kind : 'unknown'];
}
