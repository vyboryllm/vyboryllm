import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderCarousel } from '../kit/runner.js';
import { pad2, channelBar } from '../kit/helpers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const DATA = join(__dirname, 'data.json');

const THEME = process.env.THEME === 'pirate' ? 'pirate' : 'default';
const TEMPLATE_FILE = THEME === 'pirate' ? 'template-pirate.html' : 'template.html';
const TEMPLATE_PATH = join(__dirname, TEMPLATE_FILE);
const OUT_DIR = join(ROOT, 'publications', THEME === 'pirate' ? 'duma-parties-pirate' : 'duma-parties');

const VOTE_LABEL = {
  YES: 'За',
  NO: 'Против',
  ABSTAIN: 'Воздерж.',
  MIXED: 'Смешано',
  SKIP: 'Не голос.',
  UNKNOWN: 'Нет данных',
  PENDING: 'Внесён',
};
const VOTE_EMOJI = {
  YES: '✅',
  NO: '❌',
  ABSTAIN: '🟡',
  MIXED: '🟣',
  SKIP: '⚫',
  UNKNOWN: '❔',
  PENDING: '📝',
};

const CHUNK = 13;
const MAX_PER_SLIDE = 13;

function splitEven(laws, chunkSize) {
  const n = laws.length;
  if (n === 0) return [];
  const pages = Math.ceil(n / chunkSize);
  const base = Math.floor(n / pages);
  const extra = n % pages;
  const chunks = [];
  let i = 0;
  for (let p = 0; p < pages; p++) {
    const size = base + (p < extra ? 1 : 0);
    chunks.push(laws.slice(i, i + size));
    i += size;
  }
  return chunks;
}

function packSlides(categories) {
  const cats = categories.filter((c) => c.laws.length > 0);
  const slides = [];
  let i = 0;
  while (i < cats.length) {
    const cat = cats[i];
    if (cat.laws.length >= CHUNK) {
      const pages = splitEven(cat.laws, CHUNK);
      pages.forEach((laws, idx) => {
        slides.push({
          kind: 'category',
          sections: [
            {
              cat,
              laws,
              page: pages.length > 1 ? idx + 1 : null,
              totalPages: pages.length > 1 ? pages.length : null,
            },
          ],
        });
      });
      i++;
    } else {
      const sections = [{ cat, laws: cat.laws }];
      let total = cat.laws.length;
      let j = i + 1;
      while (j < cats.length && cats[j].laws.length < CHUNK && total + cats[j].laws.length <= MAX_PER_SLIDE) {
        sections.push({ cat: cats[j], laws: cats[j].laws });
        total += cats[j].laws.length;
        j++;
      }
      slides.push({ kind: 'category', sections });
      i = j;
    }
  }
  return slides;
}

function buildSlides(party) {
  const slides = [];
  slides.push({ kind: 'title', party });
  for (const s of packSlides(party.categories)) slides.push({ ...s, party });
  slides.push({ kind: 'outro', party });
  return slides;
}

function computeBreakdown(party) {
  return party.categories
    .filter((c) => c.laws.length > 0)
    .map((c) => {
      const counted = c.laws.filter((l) => l.vote !== 'UNKNOWN' && l.vote !== 'PENDING');
      const total = counted.length;
      const nonYes = counted.filter((l) => l.vote !== 'YES').length;
      return { slug: c.slug, name: c.name, emoji: c.emoji, total, nonYes };
    })
    .filter((x) => x.total > 0);
}

function computeVoteCounts(party) {
  const counts = { NO: 0, ABSTAIN: 0, MIXED: 0, SKIP: 0 };
  for (const cat of party.categories) {
    for (const law of cat.laws) {
      if (counts[law.vote] !== undefined) counts[law.vote]++;
    }
  }
  return counts;
}

// Считаем total / nonYes / share механически — чтобы цифра в hero и сумма
// разбивки по типам всегда совпадали (markdown-summary иногда содержит
// диапазон "17–18", но в карусели должен быть однозначный счёт).
function computeMechanicalSummary(party) {
  let total = 0;
  const c = { YES: 0, NO: 0, ABSTAIN: 0, MIXED: 0, SKIP: 0 };
  for (const cat of party.categories) {
    for (const law of cat.laws) {
      if (law.vote === 'UNKNOWN' || law.vote === 'PENDING') continue;
      total++;
      if (c[law.vote] !== undefined) c[law.vote]++;
    }
  }
  const nonYes = c.NO + c.ABSTAIN + c.MIXED + c.SKIP;
  const sharePct = total > 0 ? Math.round((nonYes / total) * 100) : 0;
  return { total, nonYes, sharePct };
}

function slugForSlide(slide, idx) {
  const nn = pad2(idx + 1);
  if (slide.kind === 'title') return `${nn}-title.png`;
  if (slide.kind === 'outro') return `${nn}-outro.png`;
  const first = slide.sections[0];
  const slugs = slide.sections.map((s) => s.cat.slug).join('+');
  const p = first.totalPages && first.totalPages > 1 ? `-p${first.page}` : '';
  return `${nn}-${slugs}${p}.png`;
}

function serializeSlide(slide) {
  const base = {
    kind: slide.kind,
    party: {
      id: slide.party.id,
      name: slide.party.name,
      displayName: slide.party.displayName ?? slide.party.name,
      displayTagline: slide.party.displayTagline ?? null,
      colors: slide.party.colors,
      summary: slide.party.summary,
    },
  };
  if (slide.kind === 'title') {
    return {
      ...base,
      breakdown: computeBreakdown(slide.party),
      voteCounts: computeVoteCounts(slide.party),
      mech: computeMechanicalSummary(slide.party),
    };
  }
  if (slide.kind === 'outro') {
    return {
      ...base,
      voteCounts: computeVoteCounts(slide.party),
      mech: computeMechanicalSummary(slide.party),
    };
  }
  if (slide.kind === 'category') {
    return {
      ...base,
      sections: slide.sections.map((sec) => ({
        cat: { slug: sec.cat.slug, name: sec.cat.name, emoji: sec.cat.emoji },
        page: sec.page ?? null,
        totalPages: sec.totalPages ?? null,
        laws: sec.laws.map((l) => ({
          law: l.law,
          note: l.note,
          vote: l.vote,
          label: VOTE_LABEL[l.vote] ?? l.voteText,
          emoji: VOTE_EMOJI[l.vote] ?? '•',
        })),
      })),
    };
  }
  return base;
}

async function renderSlide(page, slide, footerPage, footerTotal) {
  const payload = {
    slide: serializeSlide(slide),
    footerPage,
    footerTotal,
    theme: THEME,
    channelBar: channelBar(footerPage, footerTotal),
  };
  await page.evaluate((data) => {
    const root = document.getElementById('slide');
    const s = data.slide;
    root.className = 'slide';
    root.dataset.type = s.kind;

    const c = data.theme === 'pirate'
      ? { bg: '#F5F2E8', fg: '#000000', accent: '#000000' }
      : s.party.colors;
    root.style.setProperty('--accent', c.bg);
    if (s.kind === 'title') {
      // Title-слайд — единственный «партийный» слайд: фон цвета партии.
      root.style.setProperty('--bg', c.bg);
      root.style.setProperty('--fg', c.fg);
      root.style.setProperty('--muted', c.fg === '#FFFFFF' ? 'rgba(255,255,255,0.72)' : 'rgba(0,0,0,0.55)');
      root.style.setProperty('--accent', c.accent);
    } else {
      // Category и outro — наша брендовая палитра, цвет партии остаётся как акцент.
      root.style.setProperty('--bg', data.theme === 'pirate' ? '#F5F2E8' : '#F5F3EE');
      root.style.setProperty('--fg', data.theme === 'pirate' ? '#000000' : '#1A1A1A');
      root.style.setProperty('--muted', data.theme === 'pirate' ? 'rgba(0,0,0,0.55)' : '#6B6B6B');
      root.style.setProperty('--accent', c.bg);
    }

    const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (ch) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[ch]));

    const lawCard = (l) => `
      <div class="law">
        <div class="text">
          <div class="title-line">${esc(l.law)}</div>
          ${l.note ? `<div class="note-line">${esc(l.note)}</div>` : ''}
        </div>
        <div class="vote" data-v="${esc(l.vote)}">
          <span class="em">${esc(l.emoji)}</span>
          <span>${esc(l.label)}</span>
        </div>
      </div>
    `;

    const footer = `
      <div class="s-foot">
        <div class="src">Источник: duma.gov.ru + отчёты СМИ</div>
      </div>
    `;

    if (s.kind === 'title') {
      const display = s.party.displayName ?? s.party.name;
      const nameClass = display.length > 14 ? 'x-long' : display.length > 8 ? 'long' : '';
      const tagline = s.party.displayTagline ? `<div class="tagline">${esc(s.party.displayTagline)}</div>` : '';
      const isER = s.party.id === 'ЕР';
      const mech = s.mech ?? { total: 0, nonYes: 0, sharePct: 0 };
      const shareStr = isER ? '0' : `${mech.sharePct} %`;
      const shareCls = shareStr.length >= 7 ? 'xwide' : shareStr.length >= 5 ? 'wide' : '';

      const VC_LABEL = { NO: 'Против', ABSTAIN: 'Воздерж.', MIXED: 'Смешано', SKIP: 'Не голосовала' };
      const VC_ORDER = ['NO', 'ABSTAIN', 'MIXED', 'SKIP'];
      const counts = s.voteCounts ?? { NO: 0, ABSTAIN: 0, MIXED: 0, SKIP: 0 };
      const voteRows = VC_ORDER
        .filter((k) => counts[k] > 0)
        .map((k) => `
          <div class="vc-row">
            <span class="vc-num">${counts[k]}</span>
            <span class="vc-lbl">${esc(VC_LABEL[k])}</span>
          </div>
        `).join('');

      const heroLbl = isER
        ? `<strong>Правящая фракция</strong>
           <div class="hero-sub">Индекс измеряется относительно её позиции</div>`
        : `<strong>Индекс оппозиционности</strong>
           <div class="hero-sub">Из ${mech.total} голосов <b>${mech.nonYes} расходится с ЕР</b>:</div>
           <div class="vote-counts">${voteRows}</div>`;
      const hero = s.party.summary ? `
        <div class="hero">
          <div class="hero-num ${shareCls}">${esc(shareStr)}</div>
          <div class="hero-lbl">${heroLbl}</div>
        </div>` : '';
      const breakdown = (s.breakdown ?? []).map((row) => {
        const cls = row.nonYes === 0 ? 'zero' : row.nonYes === row.total ? 'full' : 'some';
        return `
          <div class="bd-row ${cls}">
            <span class="bd-em">${esc(row.emoji)}</span>
            <span class="bd-frac">${row.nonYes}/${row.total}</span>
            <span class="bd-name">${esc(row.name)}</span>
          </div>
        `;
      }).join('');
      const verdict = s.party.summary?.character ? `<div class="verdict">${esc(s.party.summary.character)}</div>` : '';
      root.innerHTML = `
        ${data.channelBar}
        <div class="title-top">
          <div class="eyebrow">Госдума VIII созыва · 2021 — 04.2026</div>
          <div class="party-name ${nameClass}">${esc(display)}</div>
          ${tagline}
        </div>
        <div class="title-body">
          ${hero}
          <div class="breakdown">
            <div class="bd-head">Где расходится с ЕР</div>
            ${breakdown}
          </div>
        </div>
        ${verdict}
      `;
      return;
    }

    if (s.kind === 'category') {
      const single = s.sections.length === 1;
      if (single) {
        const sec = s.sections[0];
        const pageChip = sec.totalPages > 1 ? `<div class="page-chip">${sec.page} / ${sec.totalPages}</div>` : '';
        root.innerHTML = `
          ${data.channelBar}
          <div class="cat-head">
            <div class="emoji">${esc(sec.cat.emoji)}</div>
            <div class="cat-info">
              <div class="party-label">${esc(s.party.name)}</div>
              <div class="cat-name">${esc(sec.cat.name)}</div>
            </div>
            ${pageChip}
          </div>
          <div class="laws">${sec.laws.map(lawCard).join('')}</div>
          ${footer}
        `;
      } else {
        const sectionsHtml = s.sections.map((sec) => `
          <div class="section" style="flex: ${sec.laws.length} 1 0">
            <div class="section-head">
              <span class="s-emoji">${esc(sec.cat.emoji)}</span>
              <span class="s-name">${esc(sec.cat.name)}</span>
            </div>
            <div class="law-list">
              ${sec.laws.map(lawCard).join('')}
            </div>
          </div>
        `).join('');
        root.innerHTML = `
          ${data.channelBar}
          <div class="multi-head">
            <div class="party-label">${esc(s.party.name)}</div>
            <div class="multi-title">${s.sections.map((x) => esc(x.cat.name)).join(' · ')}</div>
          </div>
          <div class="multi-sections">${sectionsHtml}</div>
          ${footer}
        `;
      }
      return;
    }

    if (s.kind === 'outro') {
      const sum = s.party.summary;
      const isER = s.party.id === 'ЕР';
      const mech = s.mech ?? { total: 0, nonYes: 0, sharePct: 0 };
      const sShare = isER ? '0' : `${mech.sharePct} %`;
      const sCls = sShare.length >= 7 ? 'xwide' : sShare.length >= 5 ? 'wide' : '';
      const display = s.party.displayName ?? s.party.name;
      const h2 = isER ? 'Правящая фракция' : 'Индекс оппозиционности';

      const VC_LABEL_O = { NO: 'Против', ABSTAIN: 'Воздерж.', MIXED: 'Смешано', SKIP: 'Не голосовала' };
      const VC_ORDER_O = ['NO', 'ABSTAIN', 'MIXED', 'SKIP'];
      const counts = s.voteCounts ?? { NO: 0, ABSTAIN: 0, MIXED: 0, SKIP: 0 };
      const voteRowsO = VC_ORDER_O
        .filter((k) => counts[k] > 0)
        .map((k) => `<div class="vc-row"><span class="vc-num">${counts[k]}</span><span class="vc-lbl">${esc(VC_LABEL_O[k])}</span></div>`)
        .join('');

      const shareLbl = isER
        ? `Индекс к самой себе<br/>не применяется`
        : `${mech.nonYes} из ${mech.total} голосов<br/>расходится с ЕР`;
      root.innerHTML = `
        ${data.channelBar}
        <div class="outro-top">
          <div class="eyebrow">Итог · ${esc(display)}</div>
          <h2>${esc(h2)}</h2>
          <div class="share-block">
            <div class="share-num ${sCls}">${esc(sShare)}</div>
            <div class="share-lbl">${shareLbl}</div>
          </div>
          ${isER ? '' : `<div class="vote-counts outro-vc">${voteRowsO}</div>`}
        </div>
        <div class="verdict">${esc(sum.character)}</div>
        <div class="disclaimer">Выборка — ~63 резонансных голосования 2021–04.2026. Индекс = доля голосов фракции, не совпавших с «За» от ЕР: «Против», «Воздержались», «Смешано» и «Не голосовала» — все считаются как расхождение. Для самой ЕР индекс не применяется (это правящая фракция, единичные «не За» — голоса против предложений оппозиции). Полная методика — в wiki/analyses/duma-voting-by-party.md.</div>
      `;
    }
  }, payload);

  await page.evaluate(() => document.fonts.ready);
}

async function main() {
  const data = JSON.parse(readFileSync(DATA, 'utf8'));

  // Собираем слайды всех партий в плоский массив с метаданными для getFilename
  // и per-party footer (каждая партия нумеруется 1..N отдельно внутри своего подкаталога).
  const allSlides = [];
  for (const party of data.parties) {
    const partySlides = buildSlides(party);
    console.log(`${party.id.padEnd(5)} → ${partySlides.length} слайдов`);
    partySlides.forEach((slide, idx) => {
      allSlides.push({
        ...slide,
        __partyId: party.id,
        __partyIdx: idx,
        __partyTotal: partySlides.length,
      });
    });
  }

  await renderCarousel({
    templatePath: TEMPLATE_PATH,
    outputDir: OUT_DIR,
    slides: allSlides,
    getFilename: (slide) => join(slide.__partyId, slugForSlide(slide, slide.__partyIdx)),
    renderSlide: async (page, slide) => {
      await renderSlide(page, slide, slide.__partyIdx + 1, slide.__partyTotal);
    },
    label: THEME,
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
