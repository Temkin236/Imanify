import { readFile, writeFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { button, expect, open, signIn, test } from './support';

test.use({ serviceWorkers: 'allow' });
test.describe.configure({ mode: 'serial' });

async function install(page: Page) {
  await signIn(page);
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
}

test('the app opens without a connection', async ({ page, context }) => {
  await install(page);
  await open(page, 'quran&surah=112');
  await expect(page.locator('#ayah-4')).toBeVisible();
  await open(page, 'chat');
  await expect(page.locator('main h1').first()).toBeVisible();

  const kept = await page.evaluate(async () => {
    const urls: string[] = [];
    for (const name of await caches.keys()) for (const request of await (await caches.open(name)).keys()) urls.push(request.url);
    return urls;
  });
  expect(kept.filter((url) => new URL(url).pathname.startsWith('/api/'))).toEqual([]);

  await context.unrouteAll();
  await context.route(/alquran|aladhan|open-meteo|islamic\.network/, (route) => route.abort('internetdisconnected'));
  await context.setOffline(true);
  for (const [screen, sign] of [
    ['home', 'main h2'], ['quran&surah=112', '#ayah-4'], ['quran&surah=50', 'text=has not been opened before'], ['prayer', 'main time'], ['azkar', 'main li'],
    ['ramadan&view=night', 'main h1'], ['calendar', 'main h1'], ['chat', 'main h1'], ['settings', 'main h1']
  ]) {
    await open(page, screen);
    await expect(page.locator(sign).first()).toBeVisible();
    await expect(page.getByText(/offline/i).first()).toBeVisible();
  }
});

test('a new version waits for a yes', async ({ page }) => {
  const file = new URL('../dist/sw.js', import.meta.url);
  const original = await readFile(file, 'utf8');
  await install(page);
  try {
    await writeFile(file, `${original}\n// next version`);
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration())!.update(); });
    await expect(page.getByRole('alert').getByText('new version')).toBeVisible();
    await Promise.all([page.waitForEvent('load'), button(page, 'Reload').click()]);
    await expect(button(page, 'Reload')).toHaveCount(0);
    expect(await page.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration())!.waiting))).toBe(false);
  } finally {
    await writeFile(file, original);
  }
});

test('the app works when the service worker cannot be installed', async ({ page, context }) => {
  await context.route('**/sw.js', (route) => route.fulfill({ status: 500 }));
  await signIn(page);
  await page.goto('/');
  await expect(page.locator('main h1, main h2').first()).toBeVisible();
});

test.describe('without a service worker, which would have kept the old files', () => {
  test.use({ serviceWorkers: 'block' });

  test('a screen file from an old version leads to a reload, then to a way out', async ({ page }) => {
    await signIn(page);
    await page.goto('/');
    await expect(page.locator('main h1, main h2').first()).toBeVisible();
    await page.route(/assets\/CalendarPage/, (route) => route.fulfill({ status: 404 }));
    const reloaded = page.waitForEvent('load');
    await page.getByRole('link', { name: 'Calendar' }).first().click();
    await reloaded;
    await expect(page.getByText(/could not|failed/i).first()).toBeVisible();
    await expect(page.getByText(/^Error code: [0-9a-f]{8}$/)).toBeVisible();
    await page.unroute(/assets\/CalendarPage/);
    await button(page, 'Reload').click();
    await expect(page.locator('main h1')).toHaveText('Calendar');
  });
});
