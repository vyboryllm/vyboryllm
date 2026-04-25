import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SRC = join(__dirname, '..', 'duma-voting-by-party.md');
const OUT = join(__dirname, 'data.json');

// party name → short code (for folder names, cross-platform safe)
const PARTY_CODES = {
  'Единая Россия': 'ЕР',
  'КПРФ': 'КПРФ',
  'ЛДПР': 'ЛДПР',
  'СРЗП (Справедливая Россия — За правду)': 'СРЗП',
  'Новые люди': 'НЛ',
};

const PARTY_COLORS = {
  'ЕР':   { bg: '#0039A6', fg: '#FFFFFF', accent: '#E8B400' },
  'КПРФ': { bg: '#C1272D', fg: '#FFFFFF', accent: '#F2C94C' },
  'ЛДПР': { bg: '#003082', fg: '#FFCC00', accent: '#FFCC00' },
  'СРЗП': { bg: '#E5A320', fg: '#1A1A1A', accent: '#B22234' },
  'НЛ':   { bg: '#3FA7FF', fg: '#FFFFFF', accent: '#1A1A1A' },
};

// category name → slug + emoji
const CATEGORY_META = {
  'Военно-политические':          { slug: 'war-politics',       emoji: '🎖️' },
  'Иноагенты':                    { slug: 'foreign-agents',     emoji: '🏷️' },
  '«Традиционные ценности»':      { slug: 'traditional-values', emoji: '💍' },
  'Цифровые запреты':             { slug: 'digital',            emoji: '📵' },
  'Власть и МСУ':                 { slug: 'power',              emoji: '🏛️' },
  'Бюджет и налоги':              { slug: 'budget',             emoji: '💰' },
  'Социальные':                   { slug: 'social',             emoji: '🤝' },
  'Миграция и правоприменение':   { slug: 'migration',          emoji: '🛂' },
};

function normalizeVote(raw) {
  const t = raw.trim();
  const lower = t.toLowerCase();

  // JS \b не работает с кириллицей → используем явные границы (пробел, скобка, конец строки)
  const END = '(?=\\s|$|\\(|,|\\/)';
  if (new RegExp(`^смешано${END}`).test(lower))          return { code: 'MIXED',   voteText: 'Смешано' };
  if (new RegExp(`^за${END}`).test(lower))               return { code: 'YES',     voteText: 'За' };
  if (new RegExp(`^против${END}`).test(lower))           return { code: 'NO',      voteText: 'Против' };
  if (/^воздержал/.test(lower))                           return { code: 'ABSTAIN', voteText: 'Воздерж.' };
  if (/^не голосовал/.test(lower))                        return { code: 'SKIP',    voteText: 'Не голос.' };
  if (/^данные не опубликованы/.test(lower))              return { code: 'UNKNOWN', voteText: 'Нет данных' };
  if (/^внесён/.test(lower) || /^внесен/.test(lower))     return { code: 'PENDING', voteText: 'Внесён' };
  return { code: 'OTHER', voteText: t };
}

function extractNote(raw) {
  // возвращает текст в первых скобках, если есть
  const m = raw.match(/\(([^)]+)\)/);
  return m ? m[1].trim() : null;
}

function parseSection(section) {
  // section = строки с "| ... | ... |"
  const lines = section
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|') && l.endsWith('|'));
  if (lines.length < 2) return [];
  // первые две — header + separator
  const rows = lines.slice(2);
  return rows
    .map((l) => l.slice(1, -1).split('|').map((c) => c.trim()))
    .filter((cells) => cells.length === 2 && cells[0] && cells[1])
    .map(([law, voteRaw]) => {
      const { code, voteText } = normalizeVote(voteRaw);
      return {
        law,
        voteRaw,
        vote: code,
        voteText,
        note: extractNote(voteRaw),
      };
    });
}

function parseSummaryTable(md) {
  // Ищем "## Сводная таблица ..." и таблицу после неё
  const idx = md.indexOf('## Сводная таблица');
  if (idx === -1) return {};
  const chunk = md.slice(idx);
  const lines = chunk.split('\n');
  const tbl = [];
  for (const l of lines) {
    const t = l.trim();
    if (t.startsWith('|') && t.endsWith('|')) tbl.push(t);
    else if (tbl.length && t.startsWith('##')) break;
  }
  if (tbl.length < 3) return {};
  const rows = tbl.slice(2).map((l) => l.slice(1, -1).split('|').map((c) => c.trim()));
  const result = {};
  for (const r of rows) {
    if (r.length < 5) continue;
    const [faction, total, nonYes, share, character] = r;
    const code = PARTY_CODES[faction] ?? faction;
    result[code] = {
      total: Number.parseInt(total, 10) || total,
      nonYes: nonYes,
      share,
      character,
    };
  }
  return result;
}

function parse() {
  const md = readFileSync(SRC, 'utf8');
  const summary = parseSummaryTable(md);

  // Режем по `## ` (партии). `##` у нас есть только для партий и для «## Сводная таблица».
  const partyHeadRe = /^## (.+)$/gm;
  const heads = [...md.matchAll(partyHeadRe)];

  const parties = [];
  for (let i = 0; i < heads.length; i++) {
    const head = heads[i];
    const name = head[1].trim();
    if (name.startsWith('Сводная таблица')) break; // дальше — служебные секции
    const start = head.index + head[0].length;
    const end = i + 1 < heads.length ? heads[i + 1].index : md.length;
    const body = md.slice(start, end);
    const code = PARTY_CODES[name];
    if (!code) {
      console.warn(`⚠️  Unknown party: ${name}`);
      continue;
    }

    // режем внутри по `### `
    const catHeadRe = /^### (.+)$/gm;
    const catHeads = [...body.matchAll(catHeadRe)];
    const categories = [];
    for (let j = 0; j < catHeads.length; j++) {
      const ch = catHeads[j];
      const catName = ch[1].trim();
      const meta = CATEGORY_META[catName];
      if (!meta) {
        console.warn(`⚠️  Unknown category: ${catName} (party: ${name})`);
        continue;
      }
      const cstart = ch.index + ch[0].length;
      const cend = j + 1 < catHeads.length ? catHeads[j + 1].index : body.length;
      const cbody = body.slice(cstart, cend);
      const laws = parseSection(cbody);
      categories.push({
        slug: meta.slug,
        name: catName,
        emoji: meta.emoji,
        laws,
      });
    }

    // для длинного имени СРЗП разносим короткое и полное
    const displayName = code === 'СРЗП' ? 'СРЗП' : name;
    const displayTagline = code === 'СРЗП' ? 'Справедливая Россия — За правду' : null;

    parties.push({
      id: code,
      name,
      displayName,
      displayTagline,
      colors: PARTY_COLORS[code],
      summary: summary[code] ?? null,
      categories,
    });
  }

  return { parties, summary, generatedAt: new Date().toISOString() };
}

function main() {
  const data = parse();
  writeFileSync(OUT, JSON.stringify(data, null, 2));
  // sanity summary
  console.log(`✓ parsed ${data.parties.length} parties`);
  for (const p of data.parties) {
    const total = p.categories.reduce((s, c) => s + c.laws.length, 0);
    const byCat = p.categories.map((c) => `${c.slug}=${c.laws.length}`).join(' ');
    console.log(`  ${p.id.padEnd(5)} ${total} laws · ${byCat}`);
  }
  console.log(`→ ${OUT}`);
}

main();
