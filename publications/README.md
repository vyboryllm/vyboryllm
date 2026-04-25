# publications/

Сгенерированные инфографика / карусели / карточки, готовые к публикации. PNG'и не версионируются (см. `.gitignore`) — билдятся из `infographics/`.

## Структура

```
publications/
├── duma-parties/           # дефолтная цветная тема (per-party карусели)
│   ├── ЕР/
│   ├── КПРФ/
│   └── ...
├── duma-parties-pirate/    # ЧБ экспериментальная тема Obra Dinn
│   └── ...
└── 2021-elections/         # нарративная карусель про выборы 2021
    ├── 01-hook.png ...
```

## Как пересобрать

```bash
cd infographics
npm install               # один раз
npm run duma-parties      # → publications/duma-parties/
npm run duma-parties:pirate  # → publications/duma-parties-pirate/
npm run 2021-elections    # → publications/2021-elections/
npm run all               # обе карусели подряд
```

Код / стили / контент живут в `infographics/<название>/`. Общая инфра (Puppeteer runner + базовые стили) — в `infographics/kit/`.
