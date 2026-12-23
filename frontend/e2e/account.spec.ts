import { readFile } from 'node:fs/promises';
import { account, button, dialog, expect, newSession, open, PASSWORD, signIn, signOut, submitAuth, test } from './support';

test('a private screen asks to sign in, then opens', async ({ page }) => {
  const { email } = await newSession(page);
  await open(page, 'profile');
  await submitAuth(page, email, PASSWORD);
  await expect(page.locator('main h1')).toHaveText('Profile');
});

test('register, sign out, wrong password, sign in', async ({ page }) => {
  const email = `new-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;
  await open(page, 'register');
  await submitAuth(page, email, 'short');
  await expect(page.getByRole('alert')).toContainText('at least 8 characters');
  await submitAuth(page, email, PASSWORD);
  await signOut(page);
  expect(await page.evaluate(() => localStorage.getItem('imanify:session'))).toBeNull();
  await submitAuth(page, email, 'wrong-password');
  await expect(page.getByText('do not match')).toBeVisible();
  await button(page, 'Show password').click();
  await expect(page.locator('#password')).toHaveAttribute('type', 'text');
  await submitAuth(page, email, PASSWORD);
  await expect(account(page)).toBeVisible();
});

test('a forgotten password gives the same answer for any address', async ({ page }) => {
  // The email itself needs Supabase. The integration tests follow the link.
  await page.route('**/api/auth/forgot-password', (route) => route.fulfill({ json: { success: true } }));
  await open(page, 'login');
  await page.getByRole('link', { name: 'Forgot your password?' }).click();
  await page.fill('#email', 'nobody@example.com');
  await button(page, 'Send the link').click();
  await expect(page.getByRole('status').getByText('If nobody@example.com has an account')).toBeVisible();
});

test('a used reset link says so', async ({ page }) => {
  await page.goto('/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid');
  await expect(page.getByText('expired or was already used')).toBeVisible();
  expect(new URL(page.url()).hash).toBe('');
});

test('change the password', async ({ app }) => {
  await open(app, 'settings');
  await button(app, 'Change password').click();
  await app.fill('#current-password', 'not-my-password');
  await app.fill('#new-password', 'another-long-1');
  await button(app, 'Save the new password').click();
  await expect(dialog(app).getByText('That password is not right.')).toBeVisible();
  await app.fill('#current-password', PASSWORD);
  await button(app, 'Save the new password').click();
  await expect(app.getByText('Password changed')).toBeVisible();
  await app.reload();
  await expect(app.locator('main h1')).toHaveText('Settings');
});

test('the data download holds the account and this device', async ({ app }) => {
  await open(app, 'calendar');
  await app.fill('#day-note', 'call family');
  await button(app, 'Save').click();
  await expect(app.getByText('Note saved')).toBeVisible();
  await open(app, 'settings');
  const [download] = await Promise.all([app.waitForEvent('download'), button(app, 'Download my data').click()]);
  const data = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(Object.keys(data)).toEqual(['account', 'device']);
  expect(Object.values(data.device.notes)).toEqual(['call family']);
  expect(JSON.stringify(data)).not.toMatch(/"(password\w*|token|refreshToken)"/i);
});

test('delete the account', async ({ page }) => {
  const email = await signIn(page);
  await open(page, 'settings');
  await button(page, 'Delete my account').click();
  const confirm = button(page, 'Delete my account now');
  await page.fill('#delete-password', 'not-my-password');
  await expect(confirm).toBeDisabled();
  await dialog(page).getByRole('checkbox').check();
  await confirm.click();
  await expect(dialog(page).getByText('That password is not right.')).toBeVisible();
  await page.fill('#delete-password', PASSWORD);
  await confirm.click();
  await submitAuth(page, email, PASSWORD);
  await expect(page.getByText('do not match')).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('imanify:u:')))).toEqual([]);
});

test('sign out everywhere ends the session', async ({ app }) => {
  await open(app, 'settings');
  await button(app, 'Sign out everywhere').click();
  await dialog(app).getByRole('button', { name: 'Sign out everywhere' }).click();
  await expect(app.locator('#email')).toBeVisible();
});

test('settings follow the account to another device', async ({ page, browser }) => {
  const email = await signIn(page);
  await open(page, 'settings');
  await button(page, '+1').click();
  await page.waitForResponse((r) => r.url().endsWith('/user/state') && r.request().method() !== 'GET');
  const other = await browser.newContext({ baseURL: 'http://localhost:4173', serviceWorkers: 'block' });
  const second = await other.newPage();
  await open(second, 'settings');
  await submitAuth(second, email, PASSWORD);
  await expect(button(second, '+1')).toHaveAttribute('aria-pressed', 'true');
  await other.close();
});

test('another account sees none of this data', async ({ app }) => {
  await open(app, 'quran&surah=1');
  await app.locator('#ayah-5').getByRole('button', { name: 'Bookmark' }).click();
  await expect(app.getByText('Bookmarked')).toBeVisible();
  await signOut(app);
  const { email } = await newSession(app);
  await submitAuth(app, email, PASSWORD);
  await expect(account(app)).toBeVisible();
  await open(app, 'quran&view=bookmarks');
  await expect(app.getByText('No bookmarks yet')).toBeVisible();
});

test('a refused session returns to the sign-in form', async ({ app }) => {
  await open(app, 'home');
  await expect(account(app)).toBeVisible();
  await app.evaluate(() => {
    const session = JSON.parse(localStorage.getItem('imanify:session')!);
    localStorage.setItem('imanify:session', JSON.stringify({ ...session, token: 'bad', refreshToken: 'bad' }));
  });
  await open(app, 'profile');
  await expect(app.locator('#email')).toBeVisible();
});
