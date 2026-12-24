import type { BrowserContext, Route } from 'playwright/test';
import { stubResponse } from '../scripts/stub-response.ts';
import type { Session } from '../src/dev/screenshot-plan.ts';
import { requestKind } from '../src/dev/request-kind.ts';

async function answer(route: Route, appOrigin: string, session: Session, unmocked: string[]): Promise<void> {
  const request = route.request();
  const url = new URL(request.url());
  const kind = requestKind(url, appOrigin);
  if (kind === 'app') {
    await route.continue();
    return;
  }
  const body = kind === 'api' ? stubResponse(url.pathname, request.method(), session) : undefined;
  if (body === undefined) {
    unmocked.push(`${request.method()} ${url.href}`);
    await route.abort();
    return;
  }
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
}

export async function mockNetwork(context: BrowserContext, appOrigin: string, session: Session): Promise<string[]> {
  const unmocked: string[] = [];
  await context.route('**/*', (route) => answer(route, appOrigin, session, unmocked));
  await context.routeWebSocket(/.*/, async (socket) => {
    unmocked.push(`WEBSOCKET ${socket.url()}`);
    await socket.close();
  });
  return unmocked;
}
