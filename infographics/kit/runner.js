/**
 * kit/runner.js — общий Puppeteer-цикл рендера карусели.
 *
 * Карусель вызывает renderCarousel({...}), передавая:
 * — templatePath: абсолютный путь к template.html карусели.
 * — outputDir: абсолютный путь, куда положить PNG (обычно в publications/<name>/).
 * — slides: массив произвольной формы (карусель сама решает схему).
 * — renderSlide(page, slide, nn, total): async функция, которая рисует слайд
 *   внутри page (через page.evaluate + innerHTML). Вызывается по одному разу
 *   на каждый слайд; после неё runner делает screenshot.
 * — getFilename(slide, idx): возвращает относительный путь файла внутри
 *   outputDir (можно с поддиректорией, например 'er/01-title.png').
 * — viewport: по умолчанию Threads 4:5 1080×1350 @2x.
 *
 * Runner агностичен к содержимому — он только запускает Chromium, крутит
 * слайды и делает скриншоты.
 */

import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer';

const DEFAULT_VIEWPORT = { width: 1080, height: 1350, deviceScaleFactor: 2 };

export async function renderCarousel({
  templatePath,
  outputDir,
  slides,
  getFilename,
  renderSlide,
  viewport = DEFAULT_VIEWPORT,
  label = '',
}) {
  if (existsSync(outputDir)) rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--font-render-hinting=medium', '--disable-font-subpixel-positioning'],
  });
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.goto(pathToFileURL(templatePath).href, { waitUntil: 'networkidle0' });

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    await renderSlide(page, slide, i + 1, slides.length);
    const file = getFilename(slide, i);
    const target = join(outputDir, file);
    mkdirSync(dirname(target), { recursive: true });
    await page.screenshot({
      path: target,
      type: 'png',
      omitBackground: false,
      clip: { x: 0, y: 0, width: viewport.width, height: viewport.height },
    });
    console.log(`  ${file}`);
  }

  await browser.close();
  const prefix = label ? `[${label}] ` : '';
  console.log(`\n✓ ${prefix}${slides.length} PNG → ${outputDir}`);
  return slides.length;
}
