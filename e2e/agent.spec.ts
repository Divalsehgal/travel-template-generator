import { expect, test, type Page } from '@playwright/test';
import { AGENT } from './emulators';

// One agent's first day, in order: set up the agency, add a package, quote a customer, the customer
// accepts from their link, then tidy up. Each step builds on the data the one before it saved.
test.describe.configure({ mode: 'serial' });

const AGENCY = 'Himalayan Trails Co.';
const TRIP = 'Spiti Valley Circuit';
const CUSTOMER = 'Priya Nair';

// WhatsApp is another site: answer it locally so a test never leaves the machine
test.beforeEach(async ({ context }) => {
  await context.route(/wa\.me|whatsapp\.com/, (route) => route.fulfill({ status: 200, body: 'WhatsApp stand-in' }));
});

const toast = (page: Page, text: string | RegExp) => page.getByRole('status').filter({ hasText: text });

test('a new agent lands on a dashboard that shows what to do first', async ({ page }) => {
  await page.goto('/dashboard/');
  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
  await expect(page.getByText('Set up your agency')).toBeVisible();
  await expect(page.getByRole('link', { name: /Your agency/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Account' })).toHaveText(AGENT.name.charAt(0));
});

test('sets up the agency once, and the workspace takes its name', async ({ page }) => {
  await page.goto('/settings/');
  await page.getByLabel('Agency name').fill(AGENCY);
  await page.getByLabel('Phone').fill('+91 98765 43210');
  await page.getByLabel('Email').fill('hello@trails.test');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(toast(page, 'Agency settings saved')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('link', { name: new RegExp(AGENCY) })).toBeVisible();
  await expect(page.getByLabel('Agency name')).toHaveValue(AGENCY);
});

test('adds a package, then edits its price', async ({ page }) => {
  await page.goto('/packages/');
  await page.getByRole('link', { name: 'New package' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'New package' })).toBeVisible();

  // Saving with no name and no days is refused with a reason
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Give the trip a name')).toBeVisible();

  await page.getByLabel('Trip name').fill(TRIP);
  await page.getByLabel('Location').fill('Kaza, Himachal');
  await page.getByLabel('Duration').fill('7 Days / 6 Nights');
  await page.getByLabel('Price per person (₹)').fill('24000');
  if ((await page.getByLabel('Day 1 title').count()) === 0) await page.getByRole('button', { name: 'Add day' }).click();
  await page.getByLabel('Day 1 title').fill('Arrive in Manali');
  await page.getByRole('button', { name: 'Save', exact: true }).click();

  await expect(toast(page, 'Package saved')).toBeVisible();
  await expect(page).toHaveURL(/\/packages\/$/);
  const card = page.getByRole('article').filter({ hasText: TRIP });
  await expect(card).toContainText('₹24,000 per person');

  await card.click({ position: { x: 24, y: 24 } }); // the photo: the whole card opens the package
  await expect(page.getByLabel('Trip name')).toHaveValue(TRIP);
  await page.getByLabel('Price per person (₹)').fill('26500');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('article').filter({ hasText: TRIP })).toContainText('₹26,500 per person');
});

test('offers the last location when adding the next package', async ({ page }) => {
  await page.goto('/packages/new/');
  await page.getByRole('group', { name: 'Recent location' }).getByRole('button', { name: 'Kaza, Himachal' }).click();
  await expect(page.getByLabel('Location')).toHaveValue('Kaza, Himachal');
  // Left unsaved: the later tests expect this agent to have one package
});

test('quotes a customer from the package and sends it on WhatsApp', async ({ page }) => {
  await page.goto('/packages/');
  await page.getByRole('article').filter({ hasText: TRIP }).getByRole('link', { name: 'Make a quote' }).click();
  await expect(page.getByRole('heading', { level: 1, name: `Quote for ${TRIP}` })).toBeVisible();

  const send = page.getByRole('button', { name: 'Send on WhatsApp' });
  await expect(send).toBeDisabled(); // no number yet
  await page.getByLabel('Name').fill(CUSTOMER);
  await page.getByLabel('WhatsApp number').fill('98100 12345');
  await page.getByLabel('Travellers').fill('2');

  const whatsapp = page.waitForEvent('popup');
  await send.click();
  const tab = await whatsapp;
  await expect(tab).toHaveURL(/wa\.me|whatsapp\.com/);
  expect(decodeURIComponent(tab.url())).toContain('/q/');
  await tab.close();
  await expect(toast(page, 'Quote saved and ready to send')).toBeVisible();

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Quotes' }).click();
  const row = page.getByRole('row').filter({ hasText: CUSTOMER });
  await expect(row).toContainText(TRIP);
  await expect(row).toContainText('₹55,650'); // 2 × ₹26,500, plus 5% GST
  await expect(row.getByRole('button', { name: `Status for ${CUSTOMER}: Sent` })).toBeVisible();
});

test('the customer opens the link and accepts, and the agent sees it', async ({ page, browser }) => {
  await page.goto('/quotes/');
  const row = page.getByRole('row').filter({ hasText: CUSTOMER });
  const id = (await row.getByRole('link', { name: CUSTOMER }).getAttribute('href'))?.match(/\/quotes\/([^/]+)/)?.[1];
  expect(id).toBeTruthy();
  await row.click(); // the middle of the row, nowhere near the name: the whole row opens the quote
  await expect(page).toHaveURL(new RegExp(`/quotes/${id}/$`));

  // The customer has no Parao account: a fresh browser with nobody signed in
  const customer = await browser.newContext();
  const link = await customer.newPage();
  await link.goto(`/q/${id}/`);
  await expect(link.getByRole('heading', { name: TRIP }).first()).toBeVisible();
  await expect(link.getByText(AGENCY).first()).toBeVisible();
  await link.getByRole('button', { name: 'Accept this quote' }).click();
  await expect(link.getByText(/^Accepted on /)).toBeVisible();
  await customer.close();

  await page.goto('/quotes/');
  const accepted = page.getByRole('row').filter({ hasText: CUSTOMER });
  await expect(accepted).toContainText('accepted by customer');
  await expect(accepted.getByRole('button', { name: `Status for ${CUSTOMER}: Accepted` })).toBeVisible();
  await page.getByRole('button', { name: /^Accepted/ }).click();
  await expect(page.getByRole('row')).toHaveCount(2); // the header and this quote

  await page.goto('/dashboard/');
  await expect(page.getByText(`${CUSTOMER} accepted the quote for ${TRIP}`)).toBeVisible();
});

test('changes a quote’s status by hand', async ({ page }) => {
  await page.goto('/quotes/');
  await page.getByRole('button', { name: `Status for ${CUSTOMER}: Accepted` }).click();
  await page.getByRole('menuitemradio', { name: 'Lost' }).click();
  await expect(toast(page, `${CUSTOMER} marked as lost`)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: `Status for ${CUSTOMER}: Lost` })).toBeVisible();
});

test('shows the free plan’s usage on billing', async ({ page }) => {
  await page.goto('/billing/');
  await expect(page.getByRole('heading', { level: 2, name: 'Free' })).toBeVisible();
  await expect(page.getByText('1 of 5 quotes made this month.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Go Pro' })).toBeVisible();
});

test('picks a theme from the account menu, and it sticks', async ({ page }) => {
  await page.goto('/dashboard/');
  await page.getByRole('button', { name: 'Account' }).click();
  await page.getByRole('radio', { name: 'Dark' }).check({ force: true });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Account' }).click();
  await page.getByRole('radio', { name: 'System' }).check({ force: true });
  await expect(page.locator('html')).not.toHaveAttribute('data-theme');
});

test('deletes the package after confirming', async ({ page }) => {
  await page.goto('/packages/');
  await page.getByRole('button', { name: `More actions for ${TRIP}` }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete this package?' });
  await dialog.getByRole('button', { name: 'Delete package' }).click();
  await expect(toast(page, `Deleted "${TRIP}"`)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'No packages yet' })).toBeVisible();
});

test('signs out from the account menu', async ({ page }) => {
  await page.goto('/dashboard/');
  await page.getByRole('button', { name: 'Account' }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login\/$/);
});
