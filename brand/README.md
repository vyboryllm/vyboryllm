# brand/ — vyboryllm brand book

Логотипы, аватары, варианты цвета. Всё рендерится из HTML/CSS через Puppeteer — то же стек, что и инфографика.

## Файлы

- `template.html` — пустой каркас, в который инжектится HTML каждого варианта.
- `styles.css` — палитра + типографика + лейауты для всех вариантов.
- `generate.js` — Puppeteer-генератор; рендерит все варианты из массива `VARIANTS` в `exports/`.
- `exports/*.png` — готовые ассеты под публикацию.

## Палитра

| Имя | HEX | Использование |
|---|---|---|
| `--light` | `#F5F3EE` | основной фон каруселей и ассетов |
| `--dark` | `#1A1A1A` | dark mode, текст на светлом |
| `--pink` | `#E89BAB` | dusty rose, акцент |
| `--pink-dark` | `#B23A5C` | dark rose, акцент primary |

## Что в `exports/`

### Аватар (square emoji-only) — для Threads / IG / TG

- `avatar-emoji-1024-light.png` — основной для Threads (светлый фон).
- `avatar-emoji-1024-dark.png` — для тёмных профилей.
- `avatar-emoji-1024-pink.png` — фирменный розовый.
- `avatar-emoji-1024-white.png` — чистый белый (для ассетов на платформах с авто-кропом).
- `avatar-emoji-512-*.png` — половинные размеры для систем, не апскейлящих.

Threads/IG обрезают аватар в круг — emoji остаются полностью видимы.

### Горизонтальный лого (emoji + wordmark)

- `logo-horizontal-light.png` (1920×480)
- `logo-horizontal-dark.png` (1920×480)

Используется в шапках сайтов, презентациях, signature-блоках.

### Стэкнутый лого (emoji сверху, wordmark снизу)

- `logo-stacked-light.png` (1200×1200)
- `logo-stacked-dark.png` (1200×1200)

Используется в open graph, обложках, печатных материалах.

### Только wordmark

- `wordmark-light.png` (1600×400)
- `wordmark-dark.png` (1600×400)

Когда эмоджи не подходит контексту (ч/б печать, технические интеграции).

## Регенерация

```bash
node brand/generate.js
```

Запускать из корня репозитория. Использует Puppeteer-Chromium из `infographics/node_modules/`.

Если нужен новый вариант — добавь объект в массив `VARIANTS` в `generate.js`. Структура:

```js
{
  name: 'имя-файла',           // без .png
  width: 1024, height: 1024,    // viewport (PNG будет 2× из-за deviceScaleFactor)
  html: '<div class="..."></div>',  // содержимое #stage
}
```

CSS-классы — в `styles.css`. Палитру меняй через CSS-переменные в `:root`.

## Логика бренда

Эмоджи **🗳️🧠** — урна для голосования + мозг. Идея: «голосовать с мозгом», информированный выбор. Это и продуктовый месседж, и LLM-намёк (мозг как cognitive AI).

Wordmark — `vybory` (жирно) + `llm` (тонко). Контраст веса = иерархия: основа («выборы»), модификатор («llm-формат»).

Шрифты — system stack (`-apple-system`, `SF Pro Display`, `Inter`, `Helvetica Neue`...). Без зависимостей от веб-фонтов.

## Channel-bar — фирменная шапка каруселей

Единый брендовый header, обязательный для каждого слайда любой карусели в `infographics/`. Канон зафиксирован в `infographics/kit/base.css` (стили) и `infographics/kit/helpers.js` (`channelBar(nn, total)`).

```
🗳️🧠  VYBORY LLM                                  1 / 8
└─emoji─┘└─wordmark────┘                          └─chip─┘
 48px    28px upper                                16px
                                                  bg=fg, fg=bg
```

Свойства:
- Эмоджи **48px** (Apple Color Emoji + fallbacks).
- Wordmark **28px**, `font-weight: 700`, `text-transform: uppercase`, `letter-spacing: 0.04em`. Цвет `--muted`. Тег `LLM` — `font-weight: 800`, цвет `--fg` (контраст с muted).
- Page-chip справа: 16px, чёрный фон (`var(--fg)`), цвет фона страницы (`var(--bg)`), pill-форма.
- Padding контейнера: `36px var(--pad) 0`.

Реализация — одна строка в render.js карусели:
```js
import { channelBar } from '../kit/helpers.js';
// ...
root.innerHTML = `${channelBar(nn, total)} <slide content>`;
```

Не дублировать стили локально и не заменять wordmark на «vyboryllm» (нижний регистр) — это путает с full-color logo в `exports/`. Wordmark в каруселях — уникальный режим (UPPERCASE с тегом-акцентом), wordmark в logo-ассетах — другой режим (lowercase + thin `llm`).

## См. также

- [`docs/brand.md`](../docs/brand.md) — голос проекта, тон, что НЕ делать словом.
- [`docs/manifest.md`](../docs/manifest.md) — позиция и обещания.
- [`infographics/kit/base.css`](../infographics/kit/base.css) — `.s-channel` и `.s-foot`.
- [`infographics/kit/helpers.js`](../infographics/kit/helpers.js) — `channelBar()`.
- [`infographics/2021-elections/`](../infographics/2021-elections/) и [`infographics/duma-parties/`](../infographics/duma-parties/) — обе карусели используют общий channel-bar.
