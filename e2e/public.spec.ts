import { expect, test } from '@playwright/test';

test.describe('visitor, signed out', () => {
  test('reads the landing page and gets to pricing and sign in', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('link', { name: 'Pricing' }).first().click();
    await expect(page).toHaveURL(/\/pricing\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goto('/login/');
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeEnabled();
  });

  test('is sent to sign in from any workspace page', async ({ page }) => {
    await page.goto('/quotes/');
    await expect(page).toHaveURL(/\/login\/$/);
  });

  test('sees a clear message for a customer link that does not exist', async ({ page }) => {
    await page.goto('/q/no-such-quote/');
    await expect(page.getByRole('heading', { name: 'This quote link is not valid' })).toBeVisible();
  });

  test('gets a not-found page for an unknown address', async ({ page }) => {
    const res = await page.goto('/nowhere-at-all/');
    expect(res?.status()).toBe(404);
  });
});
