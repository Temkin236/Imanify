import { test as base, expect, type BrowserContext, type Locator, type Page } from '@playwright/test';
import surahs from '../src/data/surahs.json' with { type: 'json' };

export const PASSWORD = 'long-enough-1';
export const TIMES = { Fajr: '05:17', Sunrise: '06:34', Dhuhr: '12:23', Asr: '15:45', Maghrib: '18:13', Isha: '19:25' };

const cors = { 'access-control-allow-origin': '*' };
const two = (n: number) => String(n).padStart(2, '0');

/** 0.6 seconds of silence, so that a recitation ends quickly. */
const silence = (() => {
  const size = 4800;
  const wav = Buffer.alloc(44 + size, 128);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + size, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(8000, 28);
  wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34); wav.write('data', 36); wav.writeUInt32LE(size, 40);
  return wav;
})();

/** Stand-ins for the outside services. The ayah text is a label, never invented scripture. */
export async function mockServices(context: BrowserContext) {
  await context.route(/api\.alquran\.cloud/, (route) => {
    const id = Number(route.request().url().match(/surah\/(\d+)/)![1]);
    const before = surahs.slice(0, id - 1).reduce((sum, s) => sum + s.ayahs, 0);
    const edition = (identifier: string) => ({
      edition: { identifier },
      ayahs: Array.from({ length: surahs[id - 1].ayahs }, (_, i) => ({ number: before + i + 1, numberInSurah: i + 1, text: `[test ${identifier} ${id}:${i + 1}]` }))
    });
    return route.fulfill({ headers: cors, json: { code: 200, data: ['quran-uthmani', 'en.sahih', 'am.sadiq'].map(edition) } });
  });
  await context.route(/api\.aladhan\.com/, (route) => {
    const [, year, month] = route.request().url().match(/calendar\/(\d+)\/(\d+)/)!.map(Number);
    const days = new Date(year, month, 0).getDate();
    return route.fulfill({
      headers: cors,
      json: {
        code: 200,
        data: Array.from({ length: days }, (_, i) => ({
          timings: Object.fromEntries(Object.entries(TIMES).map(([name, time]) => [name, `${time} (EAT)`])),
          date: { gregorian: { date: `${two(i + 1)}-${two(month)}-${year}` } }, meta: { timezone: 'Africa/Addis_Ababa' }
        }))
      }
    });
  });
  await context.route(/open-meteo\.com/, (route) => route.fulfill({
    headers: cors,
    json: route.request().url().includes('geocoding')
      ? { results: [{ name: 'Oslo', country: 'Norway', latitude: 59.91, longitude: 10.75, timezone: 'Europe/Oslo' }] }
      : { current: { temperature_2m: 19.4, weather_code: 2, is_day: 1 } }
  }));
  await context.route(/cdn\.islamic\.network/, (route) => route.fulfill({ headers: cors, contentType: 'audio/wav', body: silence }));
}

/** Today at this clock time in Addis Ababa, which is three hours ahead of UTC all year. */
export function todayAt(time: string): Date {
  const [hours, minutes] = time.split(':').map(Number);
  const day = new Date(Date.now() + 3 * 3_600_000);
  return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hours - 3, minutes));
}

export async function newSession(page: Page) {
  const email = `test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  const response = await page.request.post('http://localhost:3000/api/auth/register', { data: { email, password: PASSWORD } });
  expect(response.ok()).toBe(true);
  return { email, session: (await response.json()).data as object };
}

/** Puts a session in place the way signing in does, once per browser context. */
export async function signIn(page: Page): Promise<string> {
  const { email, session } = await newSession(page);
  await page.addInitScript((saved) => {
    if (sessionStorage.getItem('signed-in')) return;
    sessionStorage.setItem('signed-in', '1');
    localStorage.setItem('imanify:session', JSON.stringify(saved));
  }, session);
  return email;
}

export const open = (page: Page, screen: string) => page.goto(`/?tab=${screen}`);
export const dialog = (page: Page): Locator => page.getByRole('dialog').or(page.getByRole('alertdialog')).filter({ visible: true });
export const account = (page: Page): Locator => page.locator('summary[aria-label="Account menu"]');
export const button = (page: Page, name: string | RegExp, exact = typeof name === 'string'): Locator => page.getByRole('button', { name, exact });

export async function signOut(page: Page) {
  await account(page).click();
  await button(page, 'Sign out').first().click();
  await dialog(page).getByRole('button', { name: 'Sign out' }).click();
  await expect(page.locator('#email')).toBeVisible();
}

export async function submitAuth(page: Page, email: string, password: string) {
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.locator('form button[type=submit]').click();
}

interface Fixtures {
  /** A signed-in person's page. The time is 16:30 in Addis Ababa. */
  app: Page;
}

/** WebKit reports a request to our own site that a reload cancelled in these words. Access control does not apply there. */
const CANCELLED = /^\/localhost:4173\/api\/\S+ due to access control checks\.$/;

/** Every test fails when the page throws or breaks the site's content security policy. */
export const test = base.extend<Fixtures>({
  context: async ({ context }, use) => {
    await mockServices(context);
    const problems: string[] = [];
    context.on('weberror', (e) => { if (!CANCELLED.test(e.error().message)) problems.push(e.error().message); });
    context.on('console', (message) => { if (/content security policy/i.test(message.text())) problems.push(message.text()); });
    await use(context);
    expect(problems).toEqual([]);
  },
  app: async ({ page }, use) => {
    await page.clock.install({ time: todayAt('16:30') });
    await signIn(page);
    await use(page);
  }
});

export { expect };
