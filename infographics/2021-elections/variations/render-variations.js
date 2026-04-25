/**
 * Финальные цветовые варианты — рендерим ПОЛНЫЕ 7-слайдовые карусели
 * в отдельные подпапки. Каждый вариант = вся серия в одном цвете.
 *
 * Запуск: node 2021-elections/variations/render-variations.js
 */

import { mkdirSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import puppeteer from 'puppeteer';
import { renderByType } from '../render.js';
import { pad2 } from '../../kit/helpers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..', '..');
const TEMPLATE_PATH = join(__dirname, '..', 'template.html');
const DATA_PATH = join(__dirname, '..', 'data.json');
const OUT_BASE = join(ROOT, 'publications', '2021-elections-variations');

const VARIANTS = [
  {
    name: '03-purple',
    accent: '#6A1B9A',
    label: 'Классический фиолетовый — пурпур правосудия, право голоса, AI-tech',
  },
  {
    name: '08-eggplant',
    accent: '#4A148C',
    label: 'Глубокий баклажан — насыщенный пурпур, журнальный, элитный',
  },
  {
    name: '17-dark-goldenrod',
    accent: '#B8860B',
    label: 'Тёмный золотарник — «золото истины», архивный, факт-чекинг',
  },
];

function slugForSlide(slide, idx) {
  const nn = pad2(idx + 1);
  const slug = slide.type.replace(/[^a-z0-9-]+/gi, '-');
  return `${nn}-${slug}.png`;
}

async function renderVariant(browser, page, variant, slides) {
  const variantDir = join(OUT_BASE, variant.name);
  if (existsSync(variantDir)) rmSync(variantDir, { recursive: true, force: true });
  mkdirSync(variantDir, { recursive: true });

  // Inject accent override
  await page.evaluate((accent) => {
    let style = document.getElementById('variant-accent-override');
    if (!style) {
      style = document.createElement('style');
      style.id = 'variant-accent-override';
      document.head.appendChild(style);
    }
    style.textContent = `:root { --accent: ${accent} !important; }`;
  }, variant.accent);

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    const html = renderByType(slide, i + 1, slides.length);
    await page.evaluate((data) => {
      const root = document.getElementById('slide');
      root.className = 'slide';
      root.dataset.type = data.type;
      root.innerHTML = data.html;
    }, { type: slide.type, html });
    await page.evaluate(() => document.fonts.ready);

    const file = slugForSlide(slide, i);
    await page.screenshot({
      path: join(variantDir, file),
      type: 'png',
      omitBackground: false,
      clip: { x: 0, y: 0, width: 1080, height: 1350 },
    });
  }
  console.log(`  ✓ ${variant.name} (${variant.accent}) → ${slides.length} PNG`);
}

async function main() {
  const data = JSON.parse(readFileSync(DATA_PATH, 'utf8'));
  if (!existsSync(OUT_BASE)) mkdirSync(OUT_BASE, { recursive: true });

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--font-render-hinting=medium', '--disable-font-subpixel-positioning'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1350, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(TEMPLATE_PATH).href, { waitUntil: 'networkidle0' });

  for (const variant of VARIANTS) {
    await renderVariant(browser, page, variant, data.slides);
  }

  await browser.close();
  console.log(`\n✓ ${VARIANTS.length} вариантов × ${data.slides.length} слайдов → ${OUT_BASE}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
