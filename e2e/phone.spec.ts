import { expect, test } from '@playwright/test';

test('on a phone, the menu button opens the navigation and following a link closes it', async ({ page }) => {
  await page.goto('/dashboard/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav).toBeHidden();
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(nav).toBeVisible();
  await nav.getByRole('link', { name: 'Quotes' }).click();
  await expect(page).toHaveURL(/\/quotes\/$/);
  await expect(nav).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: 'Quotes' })).toBeVisible();
});
