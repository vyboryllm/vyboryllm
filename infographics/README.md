# infographics/

Монорепо генераторов инфографики для Threads-канала Госдума 2026. Один `package.json` + один `node_modules/` на все карусели. Shared-инфра — в `kit/`. Каждая тематическая карусель — отдельная папка. Сгенерированные PNG идут **не сюда**, а в `../publications/<карусель>/` (отдельно от кода).

## Структура

```
infographics/
├── package.json              # общий (puppeteer, npm scripts для всех каруселей)
├── kit/                      # shared
│   ├── base.css              # :root, viewport, .slide базовый
│   ├── helpers.js            # esc(), inline(), pad2()
│   └── runner.js             # renderCarousel() — Puppeteer-цикл
├── duma-parties/             # per-фракция колоды (5 партий × 8 слайдов)
│   ├── data.json
│   ├── parse.js              # markdown → data.json
│   ├── template.html
│   ├── template-pirate.html
│   ├── styles.css
│   ├── styles-pirate.css     # ЧБ тема Obra Dinn (бренд-активы)
│   └── render.js             # импорт ../kit/runner.js
└── 2021-elections/           # нарративная карусель
    ├── data.json
    ├── template.html
    ├── styles.css
    └── render.js
```

## Запуск

```bash
npm install                    # один раз (puppeteer + Chromium)

npm run duma-parties           # → ../publications/duma-parties/
npm run duma-parties:pirate    # → ../publications/duma-parties-pirate/
npm run duma-parties:parse     # обновить data.json из wiki-markdown

npm run 2021-elections         # → ../publications/2021-elections/

npm run all                    # duma-parties + 2021-elections
```

## Как добавить новую карусель

1. Создать `infographics/<slug>/` с файлами:
   - `data.json` — контент слайдов
   - `template.html` — каркас, линкует `../kit/base.css` + `styles.css`
   - `styles.css` — тема + специфичные data-type-ы
   - `render.js`:
     ```js
     import { renderCarousel } from '../kit/runner.js';
     import { esc, inline, pad2 } from '../kit/helpers.js';

     const OUT_DIR = join(ROOT, 'publications', '<slug>');
     // ... renderSlide / getFilename ...
     await renderCarousel({ templatePath, outputDir: OUT_DIR, slides, getFilename, renderSlide });
     ```
2. Добавить скрипт в корневой `package.json`: `"<slug>": "node <slug>/render.js"`.
3. Запустить `npm run <slug>` — PNG появятся в `../publications/<slug>/`.

## Философия

- **kit минимальный.** В `base.css` только то, что правда общее (палитра, viewport, `.slide` базовый). Всё остальное — в `styles.css` конкретной карусели. Это даёт свободу: новая карусель может иметь совершенно другой layout без форков kit-а.
- **Runner агностичен к контенту.** `renderCarousel({ slides, renderSlide, getFilename })` принимает любую форму слайдов — карусель сама решает схему.
- **Output отдельно от кода.** Код в `infographics/`, артефакты в `publications/`. Нельзя случайно закоммитить 80 PNG с парой строк правки.

## Стили

Два визуальных слоя (см. `docs/brand.md`):

- **Data-карусели** (цветные, `base.css` + styles.css конкретной карусели) — для публикации цифр, сравнений, голосований. Цвет функционален.
- **Бренд-активы** (ЧБ 1-bit, Obra Dinn) — живут в `duma-parties/styles-pirate.css`. Для обложек, открывающих слайдов, quote-cards. НЕ для data-каруселей.
