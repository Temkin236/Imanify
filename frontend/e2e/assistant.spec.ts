import { button, dialog, expect, open, test } from './support';

const ask = async (page: Parameters<typeof open>[0], question: string) => {
  await page.fill('#question', question);
  await page.keyboard.press('Enter');
};

test('answers appear as they are written, and the conversation is kept', async ({ app }) => {
  await open(app, 'chat');
  await ask(app, 'What is sabr?');
  await expect(app.locator('main strong', { hasText: 'sabr' })).toBeVisible();
  await app.reload();
  await expect(app.getByText('Patience is')).toBeVisible();
  await button(app, 'New conversation').click();
  await expect(app.getByText('What is on your mind')).toBeVisible();
  await button(app, 'Past conversations').click();
  await dialog(app).getByRole('button', { name: /sabr/ }).click();
  await button(app, 'Delete conversation').click();
  await dialog(app).getByRole('button', { name: 'Delete conversation' }).click();
  await expect(app.getByText('Conversation deleted')).toBeVisible();
});

test('a long answer can be stopped', async ({ app }) => {
  await open(app, 'chat');
  await ask(app, 'SLOW question');
  await expect(app.getByText('word3')).toBeVisible();
  await button(app, 'Stop the answer').click();
  await expect(app.getByText('You stopped this answer.')).toBeVisible();
  await ask(app, 'What is sabr?');
  await expect(app.getByText('Patience is')).toBeVisible();
});

test('a broken answer is not shown as a whole one', async ({ app }) => {
  await open(app, 'chat');
  await ask(app, 'BREAK question');
  await expect(app.getByText('broke off before it was finished')).toBeVisible();
  await expect(button(app, 'Try again')).toBeVisible();
});

test('another provider steps in when the first is busy', async ({ app }) => {
  await open(app, 'chat');
  await ask(app, 'BUSY question');
  await expect(app.getByText('The second helper answers.')).toBeVisible();
});

test('without any provider the reference library answers, and it says so', async ({ app }) => {
  await open(app, 'chat');
  await ask(app, 'DOWN: a verse about patience');
  await expect(app.getByText("comes from Imanify's own reference library")).toBeVisible();
});

test('references that are not in the library are pointed out', async ({ app }) => {
  await open(app, 'chat');
  await ask(app, 'INVENT question');
  await expect(app.getByText(/not in Imanify's reference library/)).toContainText('200:1');
});

test('a refused question is kept for another try', async ({ app }) => {
  await app.route(/\/api\/chat/, (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 429, json: { success: false } }) : route.fallback()));
  await open(app, 'chat');
  await ask(app, 'What is sabr?');
  await expect(app.getByText('Too many questions')).toBeVisible();
  await app.unroute(/\/api\/chat/);
  await button(app, 'Try again').click();
  await expect(app.getByText('Patience is')).toBeVisible();
  await expect(app.getByRole('log').getByText('What is sabr?', { exact: true })).toHaveCount(1);
});
