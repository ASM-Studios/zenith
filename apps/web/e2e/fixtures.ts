import { test as base, expect } from 'playwright/test';
import type { Session } from '../src/dev/screenshot-plan.ts';
import { mockNetwork } from './mock-network.ts';

export const test = base.extend<{ session: Session; strictNetwork: void }>({
  session: ['guest', { option: true }],
  strictNetwork: [
    async ({ context, page, baseURL, session }, provide) => {
      const unmocked = await mockNetwork(context, new URL(baseURL ?? '').origin, session);
      await provide();
      await page.waitForLoadState('networkidle');
      expect(unmocked, 'requests without a stub').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
