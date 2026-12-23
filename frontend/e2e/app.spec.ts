import { button, dialog, expect, open, test } from './support';

test('back, forward, refresh and page titles', async ({ app }) => {
  await app.goto('/');
  await app.getByRole('link', { name: 'Azkar' }).first().click();
  await expect(app.locator('main h1')).toHaveText('Azkar');
  await app.getByRole('link', { name: 'Calendar' }).first().click();
  await expect(app).toHaveTitle(/^Calendar/);
  await app.goBack();
  await expect(app.locator('main h1')).toHaveText('Azkar');
  await app.goForward();
  await app.reload();
  await expect(app.locator('main h1')).toHaveText('Calendar');
});

test('home screen shortcuts open their screens', async ({ app }) => {
  const manifest = await (await app.request.get('/manifest.webmanifest')).json();
  expect(manifest.shortcuts).toHaveLength(4);
  for (const { url } of manifest.shortcuts) {
    await app.goto(url);
    await expect(app.locator('main h1')).toBeVisible();
    await expect(app).not.toHaveTitle('Imanify');
  }
});

test('the theme is kept and colours the browser bar', async ({ app }) => {
  await open(app, 'home');
  await button(app, /light/i, false).first().click();
  const bar = await app.getAttribute('meta[name=theme-color]', 'content');
  await app.reload();
  await expect(app.locator('html')).toHaveAttribute('data-theme', 'light');
  await button(app, /dark/i, false).first().click();
  await expect(app.locator('meta[name=theme-color]')).not.toHaveAttribute('content', bar!);
});

test('languages change the text direction', async ({ app }) => {
  await open(app, 'settings');
  await button(app, 'العربية').click();
  await expect(app.locator('html')).toHaveAttribute('dir', 'rtl');
  await app.reload();
  await expect(app.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(app.locator('html')).toHaveAttribute('lang', 'ar');
  await button(app, 'አማርኛ').first().click();
  await expect(app.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(app.locator('html')).toHaveAttribute('lang', 'am');
});

test('device data can be deleted', async ({ app }) => {
  await open(app, 'ramadan');
  await button(app, 'One page more').click();
  await open(app, 'settings');
  await button(app, 'Delete data on this device').click();
  await dialog(app).getByRole('button', { name: 'Delete data on this device' }).click();
  await expect.poll(() => app.evaluate(() => Object.keys(localStorage).filter((k) => /azkar|ramadan|charity/.test(k)))).toEqual([]);
});

test('the browser may not load the site in a frame or run foreign scripts', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['content-security-policy']).toContain("script-src 'self';");
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['x-content-type-options']).toBe('nosniff');
});
