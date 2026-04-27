/**
 * vyboryllm brand book generator
 *
 * Renders logo variants as PNG via Puppeteer.
 * Output: brand/exports/*.png
 *
 * Run:  cd infographics && node ../brand/generate.js
 * (Puppeteer-Chromium уже скачан как зависимость infographics/)
 */

import { mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import puppeteer from 'puppeteer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(__dirname, 'template.html');
const OUT = join(__dirname, 'exports');

const VARIANTS = [
  // ===== Threads / IG / TG avatar — square, emoji only =====
  {
    name: 'avatar-emoji-1024-light',
    width: 1024, height: 1024,
    html: '<div class="avatar-emoji size-1024 bg-light">🗳️🧠</div>',
  },
  {
    name: 'avatar-emoji-1024-dark',
    width: 1024, height: 1024,
    html: '<div class="avatar-emoji size-1024 bg-dark">🗳️🧠</div>',
  },
  {
    name: 'avatar-emoji-1024-pink',
    width: 1024, height: 1024,
    html: '<div class="avatar-emoji size-1024 bg-pink">🗳️🧠</div>',
  },
  {
    name: 'avatar-emoji-1024-white',
    width: 1024, height: 1024,
    html: '<div class="avatar-emoji size-1024 bg-white">🗳️🧠</div>',
  },
  {
    name: 'avatar-emoji-512-light',
    width: 512, height: 512,
    html: '<div class="avatar-emoji size-512 bg-light">🗳️🧠</div>',
  },
  {
    name: 'avatar-emoji-512-dark',
    width: 512, height: 512,
    html: '<div class="avatar-emoji size-512 bg-dark">🗳️🧠</div>',
  },

  // ===== Horizontal lockup: emoji + wordmark =====
  {
    name: 'logo-horizontal-light',
    width: 1920, height: 480,
    html: `
      <div class="logo-horizontal theme-light bg-light">
        <span class="emoji">🗳️🧠</span>
        <span class="wordmark">
          <span class="vybory">vybory</span>
          <span class="llm">llm</span>
        </span>
      </div>`,
  },
  {
    name: 'logo-horizontal-dark',
    width: 1920, height: 480,
    html: `
      <div class="logo-horizontal theme-dark bg-dark">
        <span class="emoji">🗳️🧠</span>
        <span class="wordmark">
          <span class="vybory">vybory</span>
          <span class="llm">llm</span>
        </span>
      </div>`,
  },

  // ===== Stacked lockup =====
  {
    name: 'logo-stacked-light',
    width: 1200, height: 1200,
    html: `
      <div class="logo-stacked theme-light bg-light">
        <span class="emoji">🗳️🧠</span>
        <span class="wordmark">vybory<span class="llm-light">llm</span></span>
      </div>`,
  },
  {
    name: 'logo-stacked-dark',
    width: 1200, height: 1200,
    html: `
      <div class="logo-stacked theme-dark bg-dark">
        <span class="emoji">🗳️🧠</span>
        <span class="wordmark">vybory<span class="llm-light">llm</span></span>
      </div>`,
  },

  // ===== Wordmark-only =====
  {
    name: 'wordmark-light',
    width: 1600, height: 400,
    html: `<div class="wordmark-only theme-light bg-light" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;">vybory<span class="llm-light">llm</span></div>`,
  },
  {
    name: 'wordmark-dark',
    width: 1600, height: 400,
    html: `<div class="wordmark-only theme-dark bg-dark" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;">vybory<span class="llm-light">llm</span></div>`,
  },
];

async function main() {
  if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--font-render-hinting=medium', '--disable-font-subpixel-positioning'],
  });
  const page = await browser.newPage();

  for (const v of VARIANTS) {
    await page.setViewport({ width: v.width, height: v.height, deviceScaleFactor: 2 });
    await page.goto(pathToFileURL(TEMPLATE).href, { waitUntil: 'networkidle0' });
    await page.evaluate((html) => {
      document.getElementById('stage').innerHTML = html;
    }, v.html);
    await page.evaluate(() => document.fonts.ready);

    const file = join(OUT, `${v.name}.png`);
    await page.screenshot({
      path: file,
      type: 'png',
      omitBackground: false,
      clip: { x: 0, y: 0, width: v.width, height: v.height },
    });
    console.log(`  ✓ ${v.name}.png  (${v.width}×${v.height})`);
  }

  await browser.close();
  console.log(`\n✓ ${VARIANTS.length} логотипов → ${OUT}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
