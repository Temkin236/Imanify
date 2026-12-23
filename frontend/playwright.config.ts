import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const CI = Boolean(process.env.CI);
/** Tests of what only Chromium offers here: the service worker can be taken offline, and a phone emulated. */
const CHROMIUM_ONLY = /(offline|layout)\.spec\.ts/;

// With these set, only the account journey through a real Supabase stack runs. See docs/TESTING.md.
const { SUPABASE_TEST_URL = '', SUPABASE_TEST_ANON_KEY = '' } = process.env;
const LIVE = /supabase\.spec\.ts/;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? 2 : undefined,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  expect: { timeout: 8_000 },
  use: {
    baseURL: 'http://localhost:4173',
    timezoneId: 'Africa/Addis_Ababa',
    contextOptions: { reducedMotion: 'reduce' },
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'on-first-retry'
  },
  projects: SUPABASE_TEST_URL ? [{ name: 'supabase', use: devices['Desktop Chrome'], testMatch: LIVE }] : [
    { name: 'chromium', use: devices['Desktop Chrome'], testIgnore: LIVE },
    { name: 'firefox', use: devices['Desktop Firefox'], testIgnore: [CHROMIUM_ONLY, LIVE] },
    { name: 'webkit', use: devices['Desktop Safari'], testIgnore: [CHROMIUM_ONLY, LIVE] }
  ],
  // Run `npm run build` in both folders first. No hosted Supabase project and no AI key is used:
  // accounts live in the backend's test store, or in a local Supabase stack, and e2e/fake-ai.mjs plays the AI provider.
  webServer: [
    {
      command: 'node --import ../frontend/e2e/fake-ai.mjs dist/server.js',
      cwd: '../backend',
      url: 'http://localhost:3000/api/health',
      env: {
        NODE_ENV: 'test', PORT: '3000', DEV_USER_STORE_PATH: join(tmpdir(), `imanify-e2e-${process.pid}.json`), GROQ_API_KEY: 'fake',
        GEMINI_API_KEY: 'fake', OPENROUTER_API_KEY: '', APP_URL: 'http://localhost:4173',
        SUPABASE_URL: SUPABASE_TEST_URL, SUPABASE_ANON_KEY: SUPABASE_TEST_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY: ''
      }
    },
    { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173' }
  ]
});
