import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderCarousel } from '../kit/runner.js';
import { esc, pad2, channelBar } from '../kit/helpers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const DATA = join(__dirname, 'data.json');
const TEMPLATE_PATH = join(__dirname, 'template.html');
const OUT_DIR = join(ROOT, 'publications', 'ii-v-agitatsii');

const VOTE_CLASS = { 'За': 'v-yes', 'Против': 'v-no', 'Возд.': 'v-abs' };

function head(s) {
  return `
    <div class="eyebrow">${esc(s.eyebrow)}</div>
    <div class="headline${s.headlineSmall ? ' small' : ''}">${esc(s.headline)}</div>
    ${s.subtitle ? `<div class="subtitle">${esc(s.subtitle)}</div>` : ''}
  `;
}

function renderHook(s, nn, total) {
  return `
    ${channelBar(nn, total)}
    <div class="body">
      ${head(s)}
      <div class="hook-mark">
        <div class="big-lbl">Номер законопроекта</div>
        <div class="big-num">1155581-8</div>
      </div>
    </div>
  `;
}

function renderWhat(s, nn, total) {
  const items = s.items.map((i) => `
    <div class="item">
      <div class="n">${esc(i.n)}</div>
      <div class="meta">
        <div class="t">${esc(i.title)}</div>
        <div class="nt">${esc(i.note)}</div>
      </div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="body">
      ${head({ ...s, headlineSmall: true })}
      <div class="items">${items}</div>
    </div>
  `;
}

function renderAsymmetry(s, nn, total) {
  const rows = s.rows.map((r) => `
    <div class="row imp-${r.impact}">
      <div class="party">${esc(r.party)}</div>
      <div class="archive">${esc(r.archive)}</div>
      <div class="label-pill">${esc(r.label)}</div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="body">
      ${head({ ...s, headlineSmall: true })}
      <div class="rows">${rows}</div>
    </div>
  `;
}

function renderBundle(s, nn, total) {
  const lines = (block, accent) => block.lines.map((line, i) => `
    <div class="col-line"><span class="b">${i + 1}</span><span>${esc(line)}</span></div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="body">
      ${head({ ...s, headlineSmall: true })}
      <div class="columns">
        <div class="col">
          <div class="col-title">${esc(s.left.title)}</div>
          <div class="col-lines">${lines(s.left)}</div>
        </div>
        <div class="col col-accent">
          <div class="col-title">${esc(s.right.title)}</div>
          <div class="col-lines">${lines(s.right, true)}</div>
        </div>
      </div>
      <div class="equals"><span class="one">+</span> = один пакет</div>
    </div>
  `;
}

function renderVotes(s, nn, total) {
  const rounds = s.rounds.map((r) => `
    <div class="round">
      <div class="lbl">${esc(r.label)}</div>
      <div class="date">${esc(r.date)}</div>
      <div class="yes">${r.yes}</div>
      <div class="ext">против ${r.no} · возд. ${r.abs}</div>
    </div>
  `).join('');
  const factions = s.factions.map((f) => `
    <div class="faction">
      <div class="fname">${esc(f.name)}</div>
      <div class="vote-pill ${VOTE_CLASS[f.vote] ?? 'v-yes'}">${esc(f.vote)}</div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="body">
      ${head({ ...s, headlineSmall: true })}
      <div class="rounds">${rounds}</div>
      <div class="factions">${factions}</div>
    </div>
  `;
}

function renderAmendments(s, nn, total) {
  const rows = s.rows.map((r) => {
    const isKey = r.text.includes('ключевая');
    return `
      <div class="am${isKey ? ' key' : ''}">
        <div class="num">${esc(r.n)}</div>
        <div class="text">${esc(r.text)}</div>
        <div class="x">✕</div>
      </div>
    `;
  }).join('');
  return `
    ${channelBar(nn, total)}
    <div class="body">
      ${head({ ...s, headlineSmall: true })}
      <div class="badge">Все 7 отклонены</div>
      <div class="am-list">${rows}</div>
    </div>
  `;
}

function renderPitfall(s, nn, total) {
  return `
    ${channelBar(nn, total)}
    <div class="body">
      ${head({ ...s, headlineSmall: true })}
      <div class="quote-box">
        <div class="q-mark">«</div>
        <div class="q-text">${esc(s.quote)}</div>
        <div class="q-attr">${esc(s.attribution)}</div>
      </div>
      <div class="pf-foot">${esc(s.footer)}</div>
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
    case 'what': return renderWhat(s, nn, total);
    case 'asymmetry': return renderAsymmetry(s, nn, total);
    case 'bundle': return renderBundle(s, nn, total);
    case 'votes': return renderVotes(s, nn, total);
    case 'amendments': return renderAmendments(s, nn, total);
    case 'pitfall': return renderPitfall(s, nn, total);
    case 'outro': return renderOutro(s, nn, total);
    default: throw new Error(`Unknown slide type: ${s.type}`);
  }
}

async function renderSlide(page, slide, nn, total) {
  const html = renderByType(slide, nn, total);
  await page.evaluate((data) => {
    const root = document.getElementById('slide');
    root.className = 'slide';
    root.dataset.type = data.type;
    root.innerHTML = data.html;
  }, { type: slide.type, html });
  await page.evaluate(() => document.fonts.ready);
}

function slugForSlide(slide, idx) {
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
    label: 'ii-v-agitatsii',
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
