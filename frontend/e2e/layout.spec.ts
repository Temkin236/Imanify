import { expect, open, test } from './support';

const SCREENS = ['login', 'home', 'quran', 'quran&surah=2&ayah=255', 'azkar', 'prayer', 'prayer&view=qibla', 'chat', 'ramadan', 'ramadan&view=night',
  'ramadan&view=qadr', 'ramadan&view=charity', 'calendar', 'profile', 'settings', 'about'];

// Phones in every language, then a tablet held upright and on its side.
for (const [width, languages] of [[320, ['en', 'am', 'ar']], [390, ['en', 'am', 'ar']], [768, ['ar']], [1024, ['am']]] as const) {
  for (const language of languages) {
    test(`nothing is cut off at ${width} px in ${language}`, async ({ app }) => {
      test.setTimeout(60_000);
      await app.setViewportSize({ width, height: 800 });
      await app.addInitScript((l) => localStorage.setItem('imanify:prefs', JSON.stringify({ language: l })), language);
      for (const screen of SCREENS) {
        await open(app, screen);
        await expect(app.locator('main h1').first()).toBeVisible();
        const wide = await app.evaluate(() => {
          const limit = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth <= limit) return [];
          return [...document.querySelectorAll('main *')].filter((e) => {
            const box = e.getBoundingClientRect();
            return box.width > 0 && (box.right > limit + 1 || box.left < -1);
          }).map((e) => e.outerHTML.slice(0, 160));
        });
        expect.soft(wide, screen).toEqual([]);
      }
    });
  }
}

test('every Ramadan tool and azkar category is in view on a small phone', async ({ app }) => {
  await app.setViewportSize({ width: 320, height: 800 });
  for (const [screen, group, count] of [['ramadan', 'Ramadan tools', 4], ['azkar', 'Azkar category', 7]] as const) {
    await open(app, screen);
    const options = app.getByRole('group', { name: group }).getByRole('button');
    await expect(options).toHaveCount(count);
    for (const option of await options.all()) await expect(option).toBeInViewport({ ratio: 1 });
  }
});
