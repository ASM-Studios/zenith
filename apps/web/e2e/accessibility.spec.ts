import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from 'playwright/test';
import { describeViolations } from '../src/dev/axe-report.ts';
import { stubResponse } from '../scripts/stub-response.ts';
import { screenshotTargets, type Session } from '../src/dev/screenshot-plan.ts';
import { expect, test } from './fixtures.ts';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
const themes = ['light', 'dark'] as const;
const sessions: Session[] = ['guest', 'member'];

async function axeViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  return describeViolations(violations);
}

for (const theme of themes) {
  for (const session of sessions) {
    test.describe(`${theme} theme, ${session}`, () => {
      test.use({ colorScheme: theme, session });

      for (const target of screenshotTargets) {
        test(`${target.screen} has no WCAG A or AA violation`, async ({ page }) => {
          await page.goto(target.path);
          await page.waitForLoadState('networkidle');
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
          expect(await axeViolations(page), 'axe violations').toEqual([]);
        });
      }

      test('verify-email has no WCAG A or AA violation while it waits', async ({ page }) => {
        const audit = Promise.withResolvers<void>();
        const path = '/api/auth/verify-email';
        await page.route(`**${path}*`, async (route) => {
          await audit.promise;
          await route.fulfill({ json: stubResponse(path, 'GET', session) });
        });
        await page.goto('/en/verify-email');
        await expect(page.getByRole('status')).toBeVisible();
        expect(await axeViolations(page), 'axe violations').toEqual([]);
        audit.resolve();
      });
    });
  }
}
