import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderCarousel } from '../kit/runner.js';
import { esc, pad2, channelBar } from '../kit/helpers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const DATA = join(__dirname, 'data.json');
const TEMPLATE_PATH = join(__dirname, 'template.html');
const OUT_DIR = join(ROOT, 'publications', 'vpn-trafik-partii');

/* Партийные палитры — канон из infographics/duma-parties/data.json */
const PARTY_COLORS = {
  er:   { bg: '#0039A6', fg: '#FFFFFF', accent: '#E8B400' },
  kprf: { bg: '#C1272D', fg: '#FFFFFF', accent: '#F2C94C' },
  ldpr: { bg: '#003082', fg: '#FFCC00', accent: '#FFCC00' },
  srzp: { bg: '#E5A320', fg: '#1A1A1A', accent: '#B22234' },
  nl:   { bg: '#3FA7FF', fg: '#FFFFFF', accent: '#1A1A1A' },
};

const NEUTRAL_COLORS = { bg: '#F5F3EE', fg: '#1A1A1A', muted: '#6B6B6B', accent: '#B23A5C' };

function head(s) {
  return `
    <div class="eyebrow">${esc(s.eyebrow)}</div>
    <div class="headline${s.headlineSmall ? ' small' : ''}">${esc(s.headline)}</div>
    ${s.subtitle ? `<div class="subtitle">${esc(s.subtitle)}</div>` : ''}
  `;
}

function renderHook(s, nn, total) {
  // Если есть voteBreakdown — рендерим три плашки голосов; иначе старый формат с bigNum.
  if (s.voteBreakdown) {
    const rows = s.voteBreakdown.map((r) => `
      <div class="vb-row" data-tone="${esc(r.tone)}">
        <div class="vb-num">${esc(r.value)}</div>
        <div class="vb-meta">
          <div class="vb-label">${esc(r.label)}</div>
          ${r.note ? `<div class="vb-note">${esc(r.note)}</div>` : ''}
        </div>
      </div>
    `).join('');
    return `
      ${channelBar(nn, total)}
      <div class="body">
        ${head(s)}
        <div class="vote-breakdown">${rows}</div>
        ${s.voteFooter ? `<div class="vb-foot">${esc(s.voteFooter)} · 450 депутатов</div>` : ''}
      </div>
    `;
  }
  return `
    ${channelBar(nn, total)}
    <div class="body">
      ${head(s)}
      <div class="hook-mark">
        <div class="big-lbl">${esc(s.bigLabel)}</div>
        <div class="big-num">${esc(s.bigNum)}</div>
        ${s.bigFooter ? `<div class="big-foot">${esc(s.bigFooter)}</div>` : ''}
      </div>
    </div>
  `;
}

function renderParty(s, nn, total) {
  const speakers = s.speakers.map((sp) => `
    <div class="speaker">
      <div class="sp-head">
        <span class="sp-name">${esc(sp.names)}</span>
        <span class="sp-role">${esc(sp.role)}</span>
      </div>
      <div class="sp-quote">${esc(sp.quote)}</div>
      ${sp.context ? `<div class="sp-context">${esc(sp.context)}</div>` : ''}
    </div>
  `).join('');

  const actions = (s.actions || []).map((a) => `
    <div class="action">${esc(a)}</div>
  `).join('');

  // Размер названия партии — по длине строки
  const nameLen = (s.name || '').length;
  const nameCls = nameLen > 18 ? 'x-long' : nameLen > 12 ? 'long' : '';

  // Vote-value, если длинный («Внесли и поддержали») — мельче, иначе крупный
  const voteCls = (s.voteValue || '').length > 12 ? 'long' : '';

  // Разделим voteLabel на дату + вопрос (формат: "DD.MM.YYYY — текст")
  const voteParts = (s.voteLabel || '').split(/\s*—\s*/);
  const voteDate = voteParts[0] || s.voteLabel || '';
  const voteQuestion = voteParts.slice(1).join(' — ') || '';

  return `
    ${channelBar(nn, total)}
    <div class="body">
      <div class="party-name${nameCls ? ' ' + nameCls : ''}">${esc(s.name)}</div>
      <div class="party-tag">${esc(s.tag)}</div>
      <div class="party-headline">${esc(s.headline)}</div>

      <div class="section-label">Что говорят</div>
      <div class="speakers">${speakers}</div>

      <div class="section-label">Что сделали</div>
      <div class="vote-block">
        <div class="vote-head">
          <div class="vote-meta">
            <div class="vote-date">${esc(voteDate)}</div>
            ${voteQuestion ? `<div class="vote-question">${esc(voteQuestion)}</div>` : ''}
          </div>
          <div class="vote-value${voteCls ? ' ' + voteCls : ''}">${esc(s.voteValue)}</div>
        </div>
        <div class="vote-note">${esc(s.voteNote)}</div>
        ${actions ? `<div class="actions">${actions}</div>` : ''}
      </div>

      <div class="anchor">${esc(s.anchor)}</div>
    </div>
  `;
}

function renderOutro(s, nn, total) {
  const points = s.points.map((p) => `
    <div class="point">
      <div class="dot"></div>
      <div>
        <div class="pt">${esc(p.title)}</div>
        <div class="pn">${esc(p.note)}</div>
      </div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="body">
      ${head({ ...s, headlineSmall: true })}
      <div class="points">${points}</div>
      <div class="cta">
        <span>${esc(s.cta)}</span>
        <span class="ref">${esc(s.ref)}</span>
      </div>
    </div>
  `;
}

function renderByType(s, nn, total) {
  switch (s.type) {
    case 'hook': return renderHook(s, nn, total);
    case 'party': return renderParty(s, nn, total);
    case 'outro': return renderOutro(s, nn, total);
    default: throw new Error(`Unknown slide type: ${s.type}`);
  }
}

async function renderSlide(page, slide, nn, total) {
  const html = renderByType(slide, nn, total);

  // Палитра: на партийном слайде — её цвета, на остальных — нейтральные.
  let palette;
  if (slide.type === 'party' && slide.party && PARTY_COLORS[slide.party]) {
    const c = PARTY_COLORS[slide.party];
    const isLightFg = c.fg === '#FFFFFF' || c.fg === '#FFCC00';
    palette = {
      bg: c.bg,
      fg: c.fg,
      muted: isLightFg ? 'rgba(255,255,255,0.72)' : 'rgba(0,0,0,0.62)',
      accent: c.accent,
    };
  } else {
    palette = NEUTRAL_COLORS;
  }

  await page.evaluate((data) => {
    const root = document.getElementById('slide');
    root.className = 'slide';
    root.dataset.type = data.type;
    if (data.party) root.dataset.party = data.party;
    else delete root.dataset.party;
    if (data.stance) root.dataset.stance = data.stance;
    else delete root.dataset.stance;

    root.style.setProperty('--bg', data.palette.bg);
    root.style.setProperty('--fg', data.palette.fg);
    root.style.setProperty('--muted', data.palette.muted);
    root.style.setProperty('--accent', data.palette.accent);

    root.innerHTML = data.html;
  }, {
    type: slide.type,
    html,
    party: slide.party ?? null,
    stance: slide.voteStance ?? null,
    palette,
  });
  await page.evaluate(() => document.fonts.ready);
}

function slugForSlide(slide, idx) {
  if (slide.type === 'party') {
    return `${pad2(idx + 1)}-party-${slide.party}.png`;
  }
  return `${pad2(idx + 1)}-${slide.type}.png`;
}

async function main() {
  const data = JSON.parse(readFileSync(DATA, 'utf8'));
  await renderCarousel({
    templatePath: TEMPLATE_PATH,
    outputDir: OUT_DIR,
    slides: data.slides,
    getFilename: slugForSlide,
    renderSlide,
    label: 'vpn-trafik-partii',
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
