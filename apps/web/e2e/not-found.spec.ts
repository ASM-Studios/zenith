import { expect, test } from './fixtures.ts';

test('an unknown page shows the not-found page and leads back home', async ({ page }) => {
  await page.goto('/en/no/such/page');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('When and where the sky is worth watching');
});
