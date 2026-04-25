# 2021-elections — нарративная Threads-карусель

8 слайдов, 1080×1350 (Threads 4:5). Тема: «Выборы 2021 → почему ЕР победила → шансы оппозиции в 2026».

Часть общего монорепо `infographics/` — использует shared-инфру из `../kit/`.

## Запуск

```bash
# из корня infographics/
npm install
npm run 2021-elections      # → ../../publications/2021-elections/*.png
```

## Структура

- `data.json` — 8 слайдов (`type` + поля).
- `template.html` — каркас, линкует `../kit/base.css` + `styles.css`.
- `styles.css` — визуал: палитра как в kit (бежево-белый фон, чёрная типографика) + акцент `--accent: #B3261E` (confident red).
- `render.js` — 8 renderers по типам слайдов, гоняет через `../kit/runner.js`.

## Типы слайдов

1. `hook` — 49,82% → 72%. Как?
2. `split` — 225 списки / 225 одномандатки (две колонки).
3. `lost` — партии выше и ниже 5% барьера + «потерянные» 8,85%.
4. `districts-total` — 198 из 225 округов.
5. `case` — Кунцевский округ 197 (Лобанов vs Попов, до/после ДЭГ).
6. `changes-2026` — +7/+3 округов, барьер тот же.
7. `conditions` — 3 условия победы оппозиции.
8. `outro` — CTA → Telegram + источники.

## Источники цифр

Все цифры в `data.json` прослеживаются до:
- `wiki/sources/source-2026-04-23-vybory-2021-itogi.md` (официальные итоги 2021)
- `wiki/sources/source-2026-04-23-golos-narezka-2021.md` (Москва + ДЭГ)
- `wiki/analyses/kak-er-pobedila-v-2021.md` (синтез)

## Стиль

Слой 1 (data-карусель) из `docs/brand.md`. ЧБ-бренд-активы живут в `../duma-parties/styles-pirate.css` и включаются через `npm run duma-parties:pirate` — только для per-party колод, не для этой карусели.
