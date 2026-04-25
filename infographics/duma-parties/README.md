# duma-parties

Threads-карусель (1080×1350, 4:5) по фракциям Госдумы VIII созыва. Рендерит по одной колоде на партию: title-слайд + N слайдов с законопроектами по темам. Источник данных — `../../wiki/analyses/duma-voting-by-party.md` (через `parse.js` → `data.json`).

Часть общего монорепо `infographics/` — использует shared-инфру из `../kit/` (Puppeteer runner + базовые стили).

## Запуск

```bash
# из корня infographics/ (не из этой папки)
npm install                        # один раз, подтянет Chromium для Puppeteer
npm run duma-parties:parse         # обновить data.json из markdown
npm run duma-parties               # цветная тема → ../../publications/duma-parties/
npm run duma-parties:pirate        # ЧБ тема      → ../../publications/duma-parties-pirate/
```

PNG-файлы складываются в `publications/duma-parties/<party>/NN-<slug>.png`. Имя фракции в папке — кириллический короткий код (`ЕР`, `КПРФ`, `ЛДПР`, `СРЗП`, `НЛ`).

## Структура

- `data.json` — готовые данные всех партий (не редактировать руками — перегенерируется из markdown).
- `parse.js` — markdown → `data.json` (без внешних зависимостей).
- `template.html` / `template-pirate.html` — каркас, линкует `../kit/base.css` + локальный `styles.css` (+ `styles-pirate.css` для ЧБ).
- `styles.css` — основной цветной стиль (слой 1 из `docs/brand.md`). Это рабочий продакшн-стиль.
- `styles-pirate.css` — экспериментальная ЧБ-тема (слой 2, Obra Dinn).
- `render.js` — собирает слайды по всем партиям и гоняет их через `../kit/runner.js`.

## Когда ЧБ-тема

ЧБ-тема = бренд-активы: открывающие слайды, обложки, quote-cards. **Не** для публикации data-каруселей с цифрами — там цвет функционален (vote-чипы).
