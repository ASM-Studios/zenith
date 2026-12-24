import type { Page } from 'playwright';
import type { Session } from '../src/dev/screenshot-plan.ts';
import { stubResponse } from './stub-response.ts';

const apiPattern = /\/(api|ping)(\/|$)/;

export async function mockApi(page: Page, session: Session): Promise<void> {
  await page.route(apiPattern, (route) => {
    const body = stubResponse(new URL(route.request().url()).pathname, route.request().method(), session);
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body === undefined ? {} : body),
    });
  });
}
