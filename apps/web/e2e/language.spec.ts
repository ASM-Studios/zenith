import { expect, test } from './fixtures.ts';

const frenchTitle = "Quand et où le ciel vaut le coup d'œil";

test('switching the language translates the page and is remembered', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('link', { name: 'Français' }).click();
  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(frenchTitle);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');

  await page.goto('/');
  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(frenchTitle);
});
