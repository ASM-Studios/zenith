import { expect, test } from './fixtures.ts';

test('the home page loads inside the layout', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('When and where the sky is worth watching');
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
});

test('the home page shows the core version', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByTestId('core-version')).toHaveText(/^Core version \d+\.\d+\.\d+$/);
});
