/** Renders the PNG icons from public/favicon.svg. Needs Playwright: `npx playwright install chromium`. */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright');
const publicDir = new URL('../public/', import.meta.url);
const svg = readFileSync(new URL('favicon.svg', publicDir), 'utf8');

const ICONS = [
  // Maskable and Apple icons fill the square, because the system cuts the shape itself.
  { file: 'icon-192.png', size: 192 }, { file: 'icon-512.png', size: 512 },
  { file: 'icon-maskable-192.png', size: 192, full: true }, { file: 'icon-maskable-512.png', size: 512, full: true },
  { file: 'apple-touch-icon.png', size: 180, full: true }
];

const browser = await chromium.launch();
for (const { file, size, full } of ICONS) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const scale = full ? 0.86 : 1;
  await page.setContent(`<style>body{margin:0;display:grid;place-items:center;width:${size}px;height:${size}px;${full ? 'background:#10313D' : ''}}
    svg{width:${size * scale}px;height:${size * scale}px}</style>${svg}`);
  await page.screenshot({ path: new URL(file, publicDir).pathname, omitBackground: !full });
  await page.close();
}
await browser.close();
