export type RequestKind = 'app' | 'api' | 'external';

const apiPath = /^\/(api|ping)(\/|$)/;

export function requestKind(url: URL, appOrigin: string): RequestKind {
  if (url.origin !== appOrigin) {
    return 'external';
  }
  return apiPath.test(url.pathname) ? 'api' : 'app';
}
