import AxeBuilder from '@axe-core/playwright';
import { expect, open, test } from './support';

const SCREENS = [
  'home', 'quran', 'quran&surah=112', 'azkar', 'prayer', 'prayer&view=qibla', 'chat', 'ramadan', 'ramadan&view=night', 'ramadan&view=qadr',
  'ramadan&view=charity', 'calendar', 'profile', 'settings', 'about'
];

for (const [theme, language] of [['dark', 'en'], ['light', 'ar'], ['light', 'am']]) {
  test(`no accessibility problems in ${theme} ${language}`, async ({ app }) => {
    test.setTimeout(120_000);
    await app.addInitScript(([t, l]) => {
      localStorage.setItem('imanify:theme', JSON.stringify(t));
      localStorage.setItem('imanify:prefs', JSON.stringify({ language: l }));
    }, [theme, language]);
    for (const screen of SCREENS) {
      await open(app, screen);
      await expect(app.locator('main h1').first()).toBeVisible();
      await expect(app.locator('.skeleton')).toHaveCount(0);
      const { violations } = await new AxeBuilder({ page: app }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice']).analyze();
      expect.soft(violations.map((v) => `${screen}: ${v.id} ${v.nodes[0].html.slice(0, 200)}`)).toEqual([]);
    }
  });
}

test('a keyboard user can skip to the content', async ({ app, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari leaves links out of the Tab order by default');
  await open(app, 'home');
  await expect(app.locator('main h1, main h2').first()).toBeVisible();
  await app.keyboard.press('Tab');
  await app.keyboard.press('Enter');
  await expect(app.locator('main')).toBeFocused();
});
