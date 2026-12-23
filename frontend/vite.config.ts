import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

const DAY = 24 * 60 * 60;
const icon = { src: '/icon-192.png', sizes: '192x192', type: 'image/png' };

// The preview answers with the headers of the real site, so tests meet the same rules.
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as {
  headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
};
const siteHeaders = Object.fromEntries(vercel.headers.find(({ source }) => source === '/(.*)')!.headers.map(({ key, value }) => [key, value]));

export default defineConfig({
  // Vercel gives the commit. It is written in error reports.
  define: { __RELEASE__: JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local') },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // "prompt" lets people finish reading or typing before a new version loads.
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'theme.js'],
      manifest: {
        id: '/',
        name: 'Imanify: your Islamic companion',
        short_name: 'Imanify',
        description: 'Quran, azkar, prayer times, qibla, Ramadan tools and an Islamic calendar in English, Amharic and Arabic.',
        lang: 'en',
        categories: ['lifestyle', 'education'],
        theme_color: '#071B24',
        background_color: '#071B24',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          { ...icon, purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [
          { name: 'Prayer times', short_name: 'Prayers', url: '/?tab=prayer', icons: [icon] },
          { name: 'Read Quran', short_name: 'Quran', url: '/?tab=quran', icons: [icon] },
          { name: 'Daily azkar', short_name: 'Azkar', url: '/?tab=azkar', icons: [icon] },
          { name: 'Qibla compass', short_name: 'Qibla', url: '/?tab=prayer&view=qibla', icons: [icon] }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        // Only public Quran text is stored here. Backend answers are private and are
        // never listed. Prayer times are kept by the app itself, one month at a time.
        runtimeCaching: [{
          urlPattern: /^https:\/\/api\.alquran\.cloud\/v1\/surah\//,
          handler: 'CacheFirst',
          options: {
            cacheName: 'quran-text',
            expiration: { maxEntries: 114, maxAgeSeconds: 180 * DAY },
            cacheableResponse: { statuses: [200] }
          }
        }]
      }
    })
  ],
  build: {
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom/client', 'scheduler'] } }
    }
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } }
  },
  preview: { headers: siteHeaders },
  test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'] }
});
