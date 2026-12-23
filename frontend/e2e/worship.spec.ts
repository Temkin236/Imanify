import { button, dialog, expect, mockServices, open, test, todayAt } from './support';

test('azkar counters are kept, capped and reset', async ({ app }) => {
  await open(app, 'azkar&category=evening');
  const counter = button(app, /^Count Evening Protection:/, false);
  await counter.click();
  await app.reload();
  await expect(counter).toHaveAccessibleName(/1 of 3/);
  await counter.click();
  await counter.click();
  await expect(counter).toBeDisabled();
  await expect(app.getByText('1 of 13 completed')).toBeVisible();
  await app.locator('li', { has: counter }).getByRole('button', { name: 'Reset counter' }).click();
  await dialog(app).getByRole('button', { name: 'Reset counter' }).click();
  await expect(app.getByText('0 of 13 completed')).toBeVisible();
});

test('marked prayers are kept on the server, and later ones are locked', async ({ app }) => {
  await open(app, 'prayer');
  const box = (name: string) => app.getByRole('checkbox', { name: `Mark ${name} as prayed` });
  await expect(box('Isha')).toBeDisabled();
  await Promise.all([app.waitForResponse((r) => r.request().method() !== 'GET' && r.url().includes('/api/') && r.ok()), box('Dhuhr').click()]);
  await app.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('prayer')).forEach((k) => localStorage.removeItem(k)));
  await app.reload();
  await expect(box('Dhuhr')).toBeChecked();
  await box('Dhuhr').click();
  await expect(box('Dhuhr')).not.toBeChecked();
});

test('a prayer that was not saved is taken back and reported', async ({ app }) => {
  await app.route(/\/api\/.*prayer/, (route) => (route.request().method() === 'GET' ? route.fallback() : route.fulfill({ status: 500, json: { success: false } })));
  await open(app, 'prayer');
  await app.getByRole('checkbox', { name: 'Mark Asr as prayed' }).click();
  await expect(app.getByText('was not saved')).toBeVisible();
  await expect(app.getByRole('checkbox', { name: 'Mark Asr as prayed' })).not.toBeChecked();
});

test('choose a place by name or coordinates', async ({ app }) => {
  await open(app, 'prayer');
  const change = () => button(app, /Change/, false).first().click();
  await change();
  await app.fill('#city', 'oslo');
  await dialog(app).getByRole('button', { name: /Oslo/ }).click();
  await expect(app.getByText('Oslo').first()).toBeVisible();
  await change();
  await app.getByText('Enter coordinates').click();
  await app.getByLabel('Latitude').fill('120');
  await app.getByLabel('Longitude').fill('2');
  await button(app, 'Use these coordinates').click();
  await expect(app.getByText('Latitude runs')).toBeVisible();
  await app.getByLabel('Latitude').fill('9.03');
  await app.getByLabel('Longitude').fill('38.74');
  await button(app, 'Use these coordinates').click();
  await expect(app.getByText('9.03, 38.74').first()).toBeVisible();
});

test('prayer times are calculated on the device when the service is down, and it says so', async ({ app, context }) => {
  await context.unrouteAll();
  await mockServices(context);
  await context.route(/aladhan/, (route) => route.abort());
  await open(app, 'prayer');
  await expect(app.getByText('calculated on your device')).toBeVisible();
  await expect(app.locator('main time').first()).toHaveText(/0?[4-6]:\d\d/);
});

test('calendar: Hijri view, moving on, and a note', async ({ app }) => {
  await open(app, 'calendar');
  await button(app, 'Hijri').click();
  await button(app, 'Next month').click();
  await button(app, 'Today').last().click();
  await app.fill('#day-note', 'call family');
  await button(app, 'Save').click();
  await app.reload();
  await expect(app.locator('#day-note')).toHaveValue('call family');
  await button(app, 'Delete note').click();
  await dialog(app).getByRole('button', { name: 'Remove' }).click();
  await expect(app.locator('#day-note')).toHaveValue('');
});

test('home: the fast follows the clock and is recorded only when confirmed', async ({ app }) => {
  await open(app, 'home');
  await expect(app.locator('main').getByRole('link', { name: 'Prayer times' })).toBeVisible();
  await button(app, 'I am fasting').click();
  await expect(app.getByRole('progressbar', { name: "Today's fast" })).toHaveAttribute('aria-valuenow', '86');
  await app.reload();
  await button(app, 'Not fasting').click();
  await button(app, 'I am fasting').click();

  await app.clock.setSystemTime(todayAt('18:20'));
  await app.reload();
  await expect(app.getByText('Did you complete your fast?')).toBeVisible();
  await button(app, 'Yes, record it').click();
  await expect(app.locator('main').getByText('Fasted', { exact: true })).toBeVisible();
  await open(app, 'calendar');
  await expect(app.locator('[aria-label*="Fasted"]').first()).toBeVisible();
});

test('fasting: mark a day, add a note, look at another month', async ({ app }) => {
  await open(app, 'ramadan');
  await button(app, 'Excused').click();
  await app.fill('#fast-note', 'travelling');
  await app.reload();
  await expect(button(app, 'Excused')).toHaveAttribute('aria-pressed', 'true');
  await expect(app.locator('#fast-note')).toHaveValue('travelling');
  await button(app, 'Previous month').click();
  await expect(app.locator('#fast-note')).toHaveValue('');
  await button(app, 'One page more').click();
  await expect(app.getByText('1/20')).toBeVisible();
});

test('night prayer: the next night starts after the last reading', async ({ app }) => {
  await open(app, 'ramadan&view=night');
  await button(app, 'Previous night').click();
  await button(app, 'One rakat more').click();
  await button(app, 'One rakat more').click();
  await button(app, 'Save the reading').click();
  await expect(app.getByText('148 of 6236 ayahs')).toBeVisible();
  await button(app, 'Next night').click();
  await expect(app.getByRole('group', { name: 'Read from' }).getByLabel('Ayah', { exact: true })).toHaveValue('142');
  await app.getByRole('group', { name: 'Read up to' }).getByLabel('Ayah', { exact: true }).fill('5');
  await expect(app.getByText('The end comes before the beginning.')).toBeVisible();
  await expect(button(app, 'Save the reading')).toBeDisabled();
  await app.getByRole('link', { name: 'Open in the Quran' }).click();
  await expect(app).toHaveURL(/surah=2&ayah=142/);
});

test('Laylatul Qadr: later nights are locked, and the dua has its source', async ({ app }) => {
  await open(app, 'ramadan&view=qadr');
  await expect(app.getByText('Nobody can say which night it is.')).toBeVisible();
  await expect(app.getByText('Sunan Ibn Majah 3850')).toBeVisible();
  await expect(app.getByRole('button', { name: /Night 2\d of Ramadan|Night 30 of Ramadan/ })).toHaveCount(await app.getByRole('button', { name: 'Night 30 of Ramadan' }).count() + 9);
});

test('charity: totals per currency, and deleting asks first', async ({ app }) => {
  await open(app, 'ramadan&view=charity');
  const add = async (amount: string, currency: string) => {
    await app.fill('#charity-amount', amount);
    await app.selectOption('#charity-currency', currency);
    await button(app, 'Add to my record').click();
    await expect(app.locator('#charity-amount')).toHaveValue('');
  };
  await add('100', 'ETB');
  await add('50.5', 'ETB');
  await add('5', 'USD');
  await expect(app.getByText(/ETB\s150\.50 \+ USD\s5\.00/)).toBeVisible();
  await button(app, 'Delete this entry').first().click();
  await dialog(app).getByRole('button', { name: 'Cancel' }).click();
  await expect(button(app, 'Delete this entry')).toHaveCount(3);
  await button(app, 'Delete this entry').first().click();
  await dialog(app).getByRole('button', { name: 'Remove' }).click();
  await expect(button(app, 'Delete this entry')).toHaveCount(2);
});
