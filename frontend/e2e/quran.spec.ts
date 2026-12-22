import { button, dialog, expect, open, test } from './support';

test('quick search opens a verse from the keyboard', async ({ app }) => {
  await open(app, 'home');
  await expect(app.locator('main')).toContainText('19');
  await app.keyboard.press('Control+k');
  await app.keyboard.type('2:255');
  await expect(dialog(app).getByRole('button', { name: /2:255/ })).toBeVisible();
  await app.keyboard.press('Enter');
  await expect(app).toHaveURL(/surah=2&ayah=255/);
  await expect(app.locator('#ayah-255')).toBeInViewport();
});

test('bookmarks are kept on the server', async ({ app }) => {
  await open(app, 'quran&surah=1');
  await app.locator('#ayah-2').getByRole('button', { name: 'Bookmark' }).click();
  await expect(app.getByText('Bookmarked')).toBeVisible();
  await app.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('bookmark')).forEach((k) => localStorage.removeItem(k)));
  await open(app, 'quran&view=bookmarks');
  await expect(app.getByText('1:2').first()).toBeVisible();
  await button(app, 'Remove bookmark').click();
  await dialog(app).getByRole('button', { name: 'Remove' }).click();
  await expect(app.getByText('No bookmarks yet')).toBeVisible();
});

test('a note shows as text, not as HTML', async ({ app }) => {
  await open(app, 'quran&surah=1');
  await app.locator('#ayah-3').getByRole('button', { name: 'Add or edit note' }).click();
  await app.fill('#note', 'mercy <b>x</b>');
  await dialog(app).getByRole('button', { name: 'Save' }).click();
  await expect(app.getByText('Note saved')).toBeVisible();
  await open(app, 'profile');
  await expect(app.getByText('mercy <b>x</b>')).toBeVisible();
});

test('recitation moves on, repeats and stops', async ({ app }) => {
  await open(app, 'quran&surah=112');
  await app.locator('#ayah-1').getByRole('button', { name: 'Play ayah 1' }).click();
  await expect(app.getByRole('group', { name: 'Recitation player' })).toContainText('2');
  await button(app, 'Repeat is off').click();
  await button(app, 'Repeating this ayah').click();
  await expect(button(app, 'Repeating the surah')).toBeVisible();
  await button(app, 'Stop recitation').click();
});

test('go to an ayah, choose the translation, change the size', async ({ app }) => {
  await open(app, 'quran&surah=2');
  await app.fill('#go-to', '999');
  await button(app, 'Go').click();
  await expect(app.getByText('ayahs 1 to 286')).toBeVisible();
  await app.fill('#go-to', '200');
  await button(app, 'Go').click();
  await expect(app).toHaveURL(/ayah=200/);
  const size = () => app.locator('#ayah-1 .quran-text').evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  const before = await size();
  await button(app, 'Larger text').click();
  await expect.poll(size).toBeGreaterThan(before);
  await button(app, 'Arabic only').click();
  await expect(app.locator('#ayah-1 p[lang=en]')).toHaveCount(0);
});

test('the reading place is remembered', async ({ app }) => {
  await open(app, 'quran&surah=18&ayah=10');
  await expect(app.locator('#ayah-10')).toBeInViewport();
  await app.clock.runFor(3000);
  await open(app, 'home');
  await expect(app.locator('main').getByText('Al-Kahf').first()).toBeVisible();
});

test('a failed load offers another try', async ({ app, context }) => {
  await context.route(/surah\/50\//, (route) => route.abort());
  await open(app, 'quran&surah=50');
  await expect(app.getByText('could not be loaded')).toBeVisible();
  await context.unroute(/surah\/50\//);
  await button(app, 'Try again').click();
  await expect(app.locator('#ayah-1')).toBeVisible();
});

test('addresses that do not exist do not break the app', async ({ app }) => {
  for (const address of ['quran&surah=999&ayah=-4', 'nonsense', 'ramadan&view=nope']) {
    await open(app, address);
    await expect(app.locator('main h1').first()).toBeVisible();
  }
});
