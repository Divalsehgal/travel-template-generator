import { expect, test as setup } from '@playwright/test';
import { AGENT, resetEmulators } from './emulators';

// Signs in once through the real "Continue with Google" button. The auth emulator stands in for Google
// with its own account page, so no real account is used. The session is saved for the signed-in tests.
setup('sign in as a new agent', async ({ page }) => {
  await resetEmulators();
  await page.goto('/login/');
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  // The emulator's form leaves its fields unlabelled: email first, then display name
  const fields = popup.getByRole('textbox');
  // On a cold start the button can render before its script is wired up, so a first click may do nothing
  await expect(async () => {
    if (!(await fields.first().isVisible())) await popup.getByRole('button', { name: /add new account/i }).click({ timeout: 2000 });
    await expect(fields.first()).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 20_000 });
  await fields.nth(0).fill(AGENT.email);
  await fields.nth(1).fill(AGENT.name);
  await popup.getByRole('button', { name: /sign in with google/i }).click();

  await expect(page).toHaveURL(/\/dashboard\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
  await page.context().storageState({ path: 'e2e/.auth/agent.json', indexedDB: true });
});
