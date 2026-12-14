import { isRecord } from './guards.ts';

export class ApiError extends Error {
  override name = 'ApiError';
  readonly method: string;
  readonly path: string;
  readonly status: number;
  readonly body: string;

  constructor(method: string, path: string, status: number, body: string) {
    super(`${method} ${path} failed with status ${status}`);
    this.method = method;
    this.path = path;
    this.status = status;
    this.body = body;
  }

  bodyField(field: string): string | undefined {
    try {
      const data: unknown = JSON.parse(this.body);
      const value = isRecord(data) ? data[field] : undefined;
      return typeof value === 'string' ? value : undefined;
    } catch {
      return undefined;
    }
  }
}
