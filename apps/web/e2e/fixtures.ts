import { test as base, expect } from 'playwright/test';
import { mockNetwork } from './mock-network.ts';

export const test = base.extend<{ strictNetwork: void }>({
  strictNetwork: [
    async ({ context, page, baseURL }, provide) => {
      const unmocked = await mockNetwork(context, new URL(baseURL ?? '').origin);
      await provide();
      await page.waitForLoadState('networkidle');
      expect(unmocked, 'requests without a stub').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
