/**
 * One person's way through a real Supabase stack: confirm the address, sign in, save,
 * reset the password by email, and leave. It needs SUPABASE_TEST_URL, SUPABASE_TEST_ANON_KEY
 * and SUPABASE_TEST_MAIL_URL (Mailpit). Never point it at the production project.
 */
import type { Page } from '@playwright/test';
import { account, button, dialog, expect, open, PASSWORD, submitAuth, test } from './support';

const MAIL = process.env.SUPABASE_TEST_MAIL_URL!;
const NEXT = 'second-Passw0rd';

async function emailLink(page: Page, to: string, position: number): Promise<string> {
  const search = `${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`;
  await expect.poll(async () => (await (await page.request.get(search)).json()).messages.length, { timeout: 15_000 }).toBe(position);
  const { messages } = await (await page.request.get(search)).json();
  const mail = await (await page.request.get(`${MAIL}/api/v1/message/${messages[0].ID}`)).json();
  return mail.HTML.match(/href="([^"]+)"/)[1].replaceAll('&amp;', '&');
}

test('confirm, sign in, save, reset by email, sign in again, delete', async ({ page, browser }) => {
  test.setTimeout(90_000);
  const email = `journey-${Date.now()}@example.com`;
  await open(page, 'register');
  await submitAuth(page, email, PASSWORD);

  // Local stacks can be set to confirm new addresses at once.
  await expect(account(page).or(page.getByText('Check your email'))).toBeVisible();
  let mails = 0;
  if (await page.getByText('Check your email').isVisible()) {
    const link = await emailLink(page, email, ++mails);
    await page.goto(link);
    await expect(page.getByText('Your email is confirmed')).toBeVisible();
    await submitAuth(page, email, PASSWORD);
  }
  await expect(account(page)).toBeVisible();

  await open(page, 'quran&surah=1');
  await page.locator('#ayah-2').getByRole('button', { name: 'Bookmark' }).click();
  await expect(page.getByText('Bookmarked')).toBeVisible();

  // Another device forgets the password and gets a link.
  const other = await browser.newContext({ baseURL: 'http://localhost:4173', serviceWorkers: 'block' });
  const second = await other.newPage();
  await open(second, 'forgot');
  await second.fill('#email', email);
  await button(second, 'Send the link').click();
  await expect(second.getByText('a link is on its way')).toBeVisible();
  const reset = await emailLink(second, email, ++mails);
  await second.goto(reset);
  await expect(second.getByRole('heading', { name: 'Choose a new password' })).toBeVisible();
  expect(new URL(second.url()).hash).toBe('');
  await second.fill('#password', NEXT);
  await button(second, 'Save the new password').click();
  await expect(account(second)).toBeVisible();

  // What the first device saved is there, and the used link is not good for a second time.
  await open(second, 'quran&view=bookmarks');
  await expect(second.getByText('1:2').first()).toBeVisible();
  const third = await other.newPage();
  await third.goto(reset);
  await expect(async () => {
    expect(await third.evaluate(() => document.body.innerText)).not.toContain('Choose a new password');
  }).toPass();

  await open(second, 'settings');
  await button(second, 'Delete my account').click();
  await second.fill('#delete-password', NEXT);
  await dialog(second).getByRole('checkbox').check();
  await button(second, 'Delete my account now').click();
  await submitAuth(second, email, NEXT);
  await expect(second.getByText('do not match')).toBeVisible();
  await other.close();

  // The first device is signed out as soon as its session has to be renewed.
  await page.evaluate(() => {
    const session = JSON.parse(localStorage.getItem('imanify:session')!);
    localStorage.setItem('imanify:session', JSON.stringify({ ...session, expiresAt: 1 }));
  });
  await open(page, 'profile');
  await expect(page.locator('#email')).toBeVisible();
});
