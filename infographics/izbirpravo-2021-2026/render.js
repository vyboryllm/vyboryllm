import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderCarousel } from '../kit/runner.js';
import { esc, pad2, channelBar } from '../kit/helpers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const DATA = join(__dirname, 'data.json');
const TEMPLATE_PATH = join(__dirname, 'template.html');
const OUT_DIR = join(ROOT, 'publications', 'izbirpravo-2021-2026');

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
        <div class="big-lbl">${esc(s.bigLabel)}</div>
        <div class="big-num">${esc(s.bigNum)}</div>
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
  if (s.groups) {
    const renderInner = (g) => {
      if (g.subgroups) {
        return `<div class="g-subs">${g.subgroups.map((sg) => `
          <div class="g-sub">
            <div class="g-sub-head"><span class="g-sub-title">${esc(sg.title)}</span><span class="g-sub-count">${esc(sg.count)}</span></div>
            <div class="g-laws">${sg.laws.map((l) => `<div class="g-law">${esc(l)}</div>`).join('')}</div>
          </div>
        `).join('')}</div>`;
      }
      return `<div class="g-laws">${g.laws.map((l) => `<div class="g-law">${esc(l)}</div>`).join('')}</div>`;
    };
    const groups = s.groups.map((g) => `
      <div class="group ${g.tone === 'accent' ? 'group-accent' : ''}">
        <div class="g-head">
          <div class="g-title">${esc(g.title)}</div>
          <div class="g-count">${esc(g.count)}</div>
        </div>
        ${renderInner(g)}
      </div>
    `).join('');
    return `
      ${channelBar(nn, total)}
      <div class="body">
        ${head({ ...s, headlineSmall: true })}
        <div class="groups">${groups}</div>
      </div>
    `;
  }
  const lines = (block) => block.lines.map((line, i) => `
    <div class="col-line"><span class="b">${i + 1}</span><span>${esc(line)}</span></div>
  `).join('');
  const equals = s.equals ?? '+ = один пакет';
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
          <div class="col-lines">${lines(s.right)}</div>
        </div>
      </div>
      <div class="equals">${esc(equals)}</div>
    </div>
  `;
}

function renderVotes(s, nn, total) {
  const rounds = s.rounds.map((r) => `
    <div class="round">
      <div class="lbl">${esc(r.label)}</div>
      <div class="date">${esc(r.date)}</div>
      <div class="yes">${esc(r.yes)}</div>
      <div class="ext">${esc(r.ext)}</div>
    </div>
  `).join('');
  const factions = s.factions.map((f) => `
    <div class="faction">
      <div class="fname">${esc(f.name)}</div>
      <div class="vote-pill ${f.tone ? 'v-' + f.tone : 'v-yes'}">${esc(f.vote)}</div>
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
      <div class="badge">${esc(s.badge ?? 'Все отклонены')}</div>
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
    if (data.density) root.dataset.density = data.density;
    else delete root.dataset.density;
    root.innerHTML = data.html;
  }, { type: slide.type, html, density: slide.density ?? null });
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
    label: 'izbirpravo-2021-2026',
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
