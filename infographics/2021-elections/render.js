import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderCarousel } from '../kit/runner.js';
import { esc, inline, pad2 } from '../kit/helpers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const DATA = join(__dirname, 'data.json');
const TEMPLATE_PATH = join(__dirname, 'template.html');
const OUT_DIR = join(ROOT, 'publications', '2021-elections');

function channelBar(nn, total) {
  return `
    <div class="s-channel">
      <span class="brand">🗳️🧠</span>
      <span>vybory</span><span class="tag">LLM</span>
      <span class="spacer"></span>
      <span class="nn">${nn} / ${total}</span>
    </div>
  `;
}

function footer(src, nn, total) {
  return `
    <div class="s-foot">
      <div class="src">${esc(src)}</div>
    </div>
  `;
}

function renderHook(s, nn, total) {
  return `
    ${channelBar(nn, total)}
    <div class="body">
      <div class="headline">${esc(s.headline)}</div>
      <div class="subtitle">${esc(s.subtitle)}</div>
      <div class="numbers">
        <div class="big">${esc(s.heroStart)}</div>
        <div class="arrow">→</div>
        <div class="big red">${esc(s.heroEnd)}</div>
        <div class="caption">
          <span class="b1">${esc(s.caption1)}</span>
          &nbsp;→&nbsp;
          <span class="b2">${esc(s.caption2)}</span>
        </div>
      </div>
    </div>
    ${footer('Источник: cikrf.ru, РБК (21.09.2021)', nn, total)}
  `;
}

function renderSplit(s, nn, total) {
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="headline" style="font-size:20px; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; color:var(--accent);">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="columns">
      <div class="col">
        <div class="label">${esc(s.leftLabel)}</div>
        <div class="num">${esc(s.leftNum)}</div>
        <div class="sub">${esc(s.leftSub)}</div>
        <div class="note">${esc(s.leftNote)}</div>
        <div class="er">${esc(s.leftER)}</div>
      </div>
      <div class="col">
        <div class="label">${esc(s.rightLabel)}</div>
        <div class="num">${esc(s.rightNum)}</div>
        <div class="sub">${esc(s.rightSub)}</div>
        <div class="note">${esc(s.rightNote)}</div>
        <div class="er">${esc(s.rightER)}</div>
      </div>
    </div>
    <div class="bottom">${esc(s.bottom)}</div>
    ${footer('Источник: cikrf.ru, закон о выборах (ст. 87–89)', nn, total)}
  `;
}

function renderLost(s, nn, total) {
  const above = s.above.map((r) => `
    <div class="row">
      <div class="pct">${esc(r.pct)}%</div>
      <div class="name">${esc(r.name)}</div>
      <div class="mand">${esc(r.mand)}</div>
    </div>
  `).join('');
  const below = s.below.map((r) => `
    <div class="row lost-bg">
      <div class="pct">${esc(r.pct)}%</div>
      <div class="name">${esc(r.name)}</div>
      <div class="mand">0 мандатов</div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="headline" style="font-size:18px; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; color:var(--accent);">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="list">
      <div class="group-label">Прошли 5%</div>
      ${above}
      <div class="divider"><span>граница 5%</span></div>
      <div class="group-label muted">Не прошли</div>
      ${below}
    </div>
    <div class="caption">${inline(s.caption).replace('8,85%', '<strong>8,85%</strong>')}</div>
    ${footer('Источник: cikrf.ru, закон о выборах (ст. 88)', nn, total)}
  `;
}

function renderDistrictsTotal(s, nn, total) {
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="headline" style="font-size:18px; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; color:var(--accent);">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="hero">
      <div class="big">${esc(s.big)}</div>
      <div class="of">${esc(s.of)}</div>
      <div class="pct">${esc(s.pct)}</div>
    </div>
    <div class="body">${inline(s.body)}</div>
    ${footer('Источник: cikrf.ru, Коммерсантъ (20.09.2021)', nn, total)}
  `;
}

function renderCase(s, nn, total) {
  const beforeRows = s.beforeRows.map((r) => `
    <div class="row">
      <div class="who">${esc(r.who)}<span class="party">${esc(r.party)}</span></div>
      <div class="n">${esc(r.n)}</div>
    </div>
  `).join('');
  const afterRows = s.afterRows.map((r) => `
    <div class="row">
      <div class="who">${esc(r.who)}<span class="party">${esc(r.party)}</span></div>
      <div class="n">${esc(r.n)}</div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
      <div class="sub">${esc(s.sub)}</div>
    </div>
    <div class="cards">
      <div class="card">
        <div class="stamp">${esc(s.beforeLabel)}</div>
        ${beforeRows}
        <div class="lead">${esc(s.beforeLead)}</div>
      </div>
      <div class="card after">
        <div class="stamp">${esc(s.afterLabel)}</div>
        ${afterRows}
        <div class="lead">${esc(s.afterLead)}</div>
      </div>
    </div>
    <div class="punchline">${inline(s.punchline)}</div>
    ${footer('Источник: «Новая газета», Meduza (20.09.2021)', nn, total)}
  `;
}

function renderChanges(s, nn, total) {
  const items = s.items.map((it) => {
    const deltaCls = it.delta.length > 3 ? 'delta sm' : 'delta';
    const itemCls = it.change === false ? 'item same' : 'item';
    return `
      <div class="${itemCls}">
        <div class="${deltaCls}">${esc(it.delta)}</div>
        <div class="txt"><strong>${esc(it.txt)}</strong><small>${esc(it.note)}</small></div>
      </div>
    `;
  }).join('');
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="headline" style="font-size:18px; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; color:var(--accent);">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
      <div class="date">${esc(s.date)}</div>
    </div>
    <div class="items">${items}</div>
    <div class="footnote">${inline(s.footnote)}</div>
    ${footer('Источник: duma.gov.ru, закон о выборах (ст. 12)', nn, total)}
  `;
}

function renderConditions(s, nn, total) {
  const steps = s.steps.map((st) => `
    <div class="step">
      <div class="num">${esc(st.num)}</div>
      <div>
        <div class="h">${esc(st.h)}</div>
        <div class="b">${inline(st.b)}</div>
      </div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="headline" style="font-size:18px; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; color:var(--accent);">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="steps">${steps}</div>
    ${footer('Источник: cikrf.ru, анализ на нашей вики', nn, total)}
  `;
}

function renderOutro(s, nn, total) {
  const sources = s.sources.map((x) => `<div>· ${esc(x)}</div>`).join('');
  const note = s.ctaNote ? `<div class="cta-note">${esc(s.ctaNote)}</div>` : '';
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="body">${inline(s.body)}</div>
    <div class="cta-box">
      <div class="l">${esc(s.ctaLabel)}</div>
      <div class="h">${esc(s.ctaHandle)}</div>
      ${note}
    </div>
    <div class="sources">
      <span class="lbl">Источники</span>
      ${sources}
    </div>
    ${footer('Госдума 2026 · открытая вики + инфографика', nn, total)}
  `;
}

function renderSystemIntro(s, nn, total) {
  const bars = s.halves.map((h) => `
    <div class="si-bar-half ${esc(h.kind)}">
      <span class="si-bar-n">${esc(h.n)}</span>
    </div>
  `).join('');
  const cols = s.halves.map((h) => `
    <div class="si-col">
      <div class="si-col-label">${esc(h.label)}</div>
      <div class="si-col-lead">${esc(h.lead)}</div>
      <div class="si-col-text">${inline(h.text)}</div>
    </div>
  `).join('');
  const voteRows = s.vote.rows.map((r) => `
    <div class="si-vote-row ${esc(r.kind)}">
      <div class="si-vote-badge">${esc(r.vote)}</div>
      <div class="si-vote-parties">${esc(r.parties)}</div>
    </div>
  `).join('');
  const subtitle = s.subtitle ? `<div class="subtitle">${esc(s.subtitle)}</div>` : '';
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="title">${esc(s.title)}</div>
      ${subtitle}
    </div>
    <div class="si-bar">${bars}</div>
    <div class="si-cols">${cols}</div>
    <div class="si-history">${inline(s.history)}</div>
    <div class="si-vote">
      <div class="si-vote-label">${esc(s.vote.label)}</div>
      <div class="si-vote-rows">${voteRows}</div>
      <div class="si-vote-caption">${inline(s.vote.caption)}</div>
    </div>
    ${footer('Источник: ФЗ-20 (22.02.2014); duma.gov.ru, РИА Новости', nn, total)}
  `;
}

function renderMandateBreakdown(s, nn, total) {
  const sources = s.sources.map((src) => `
    <div class="mb-source ${esc(src.kind)}">
      <div class="mb-n">${esc(src.n)}</div>
      <div class="mb-info">
        <div class="mb-label">${esc(src.label)}</div>
        <div class="mb-note">${inline(src.note)}</div>
      </div>
    </div>
  `).join('');
  const kicker = s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : '';
  const subtitle = s.subtitle ? `<div class="subtitle">${esc(s.subtitle)}</div>` : '';
  return `
    ${channelBar(nn, total)}
    <div class="head">
      ${kicker}
      <div class="title">${esc(s.title)}</div>
      ${subtitle}
    </div>
    <div class="hero">
      <div class="big">${esc(s.big)}</div>
      <div class="of">${esc(s.of)}</div>
      <div class="pct">${esc(s.pct)}</div>
    </div>
    <div class="mb-sources">${sources}</div>
    ${footer('Источник: ЦИК РФ, закон о выборах (ст. 88–89)', nn, total)}
  `;
}

function renderTurnoutReality(s, nn, total) {
  const off = s.offStats.map((r) => `
    <div class="tr-row"><div class="tr-k">${esc(r.k)}</div><div class="tr-v">${esc(r.v)}</div></div>
  `).join('');
  const shp = s.shpilkinStats.map((r) => `
    <div class="tr-row ${r.highlight ? 'hl' : ''}"><div class="tr-k">${esc(r.k)}</div><div class="tr-v">${esc(r.v)}</div></div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="tr-cols">
      <div class="tr-col off">
        <div class="tr-col-label">Официально (ЦИК)</div>
        ${off}
      </div>
      <div class="tr-col real">
        <div class="tr-col-label">По Шпилькину</div>
        ${shp}
      </div>
    </div>
    <div class="tr-shpilkin-note">${esc(s.shpilkinIntro)}</div>
    <div class="tr-polls-line">${inline(s.pollsLine)}</div>
    <div class="punchline">${inline(s.punchline)}</div>
    ${footer('Источник: Шпилькин, «Новая газета» (21.09.2021); ВЦИОМ, Левада, ФОМ', nn, total)}
  `;
}

function renderDistrictsBreakdown(s, nn, total) {
  const m = s.mechanisms;
  const tableHtml = m[0].table.map((r) => `
    <div class="db-trow">
      <div class="db-region">${esc(r.region)}</div>
      <div class="db-turnout">${esc(r.turnout)}</div>
      <div class="db-er">${esc(r.er)}</div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="hero">
      <div class="big">${esc(s.big)}</div>
      <div class="of">${esc(s.of)}</div>
      <div class="pct">${esc(s.pct)}</div>
    </div>
    <div class="db-mech">
      <div class="db-mech-head">
        <div class="db-mech-title">${esc(m[0].title)}</div>
        <div class="db-mech-count">${esc(m[0].count)}</div>
      </div>
      <div class="db-mech-explain">${esc(m[0].explain)}</div>
      <div class="db-table">
        <div class="db-thead">
          <div>Регион</div><div>Явка</div><div>За ЕР</div>
        </div>
        ${tableHtml}
      </div>
    </div>
    <div class="db-mech">
      <div class="db-mech-head">
        <div class="db-mech-title">${esc(m[1].title)}</div>
        <div class="db-mech-count">${esc(m[1].count)}</div>
      </div>
      <div class="db-mech-explain">${esc(m[1].explain)}</div>
      <div class="db-mech-example">${esc(m[1].example)}</div>
    </div>
    <div class="db-note">${esc(s.note)}</div>
    ${footer('Источник: ЦИК РФ, «Голос»', nn, total)}
  `;
}

function renderVerdict(s, nn, total) {
  const steps = s.ctaSteps.map((x) => `<li>${inline(x)}</li>`).join('');
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="verdict-eq">
      <div class="veq-side left">
        <div class="veq-value">${esc(s.equationLeft)}</div>
        <div class="veq-sub">${inline(s.equationLeftSub)}</div>
      </div>
      <div class="veq-arrow">→</div>
      <div class="veq-side right">
        <div class="veq-value">${esc(s.equationRight)}</div>
        <div class="veq-sub">${inline(s.equationRightSub)}</div>
      </div>
    </div>
    <div class="verdict-body">${inline(s.body)}</div>
    <div class="verdict-cta">
      <div class="cta-kicker">${esc(s.ctaKicker)}</div>
      <div class="cta-title">${esc(s.ctaTitle)}</div>
      <ol class="cta-steps">${steps}</ol>
    </div>
    ${footer('Расчёт: данные ЦИК + анализ Шпилькина', nn, total)}
  `;
}

function renderValueBomb(s, nn, total) {
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="headline">${esc(s.headline)}</div>
    </div>
    <div class="numbers">
      <div class="big strike">${esc(s.heroStart)}</div>
      <div class="arrow">→</div>
      <div class="big red">${esc(s.heroEnd)}</div>
      <div class="caption">
        <span class="b1">${esc(s.caption1)}</span>
        &nbsp;→&nbsp;
        <span class="b2">${esc(s.caption2)}</span>
      </div>
    </div>
    <div class="body">${inline(s.body)}</div>
    <div class="punchline">${inline(s.punchline)}</div>
    ${footer('Источник: Шпилькин, «Новая газета» (21.09.2021)', nn, total)}
  `;
}

function renderDistrictsMath(s, nn, total) {
  const opp = s.oppositionRows.map((r) => `
    <div class="opp-row">
      <div class="opp-party">${esc(r.party)}</div>
      <div class="opp-n">${esc(r.n)}</div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="hero">
      <div class="big">${esc(s.big)}</div>
      <div class="of">${esc(s.of)}</div>
      <div class="pct">${esc(s.pct)}</div>
    </div>
    <div class="body">${inline(s.body)}</div>
    <div class="opposition">
      <div class="opp-label">${esc(s.oppositionLabel)}</div>
      <div class="opp-rows">${opp}</div>
      <div class="opp-note">${esc(s.oppositionNote)}</div>
    </div>
    ${footer('Источник: ЦИК РФ, Коммерсантъ (20.09.2021)', nn, total)}
  `;
}

function renderSultanates(s, nn, total) {
  const rows = s.table.map((r) => `
    <div class="sult-row">
      <div class="sult-region">${esc(r.region)}</div>
      <div class="sult-turnout">${esc(r.turnout)}</div>
      <div class="sult-er">${esc(r.er)}</div>
    </div>
  `).join('');
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="sult-table">
      <div class="sult-header">
        <div>Регион</div>
        <div>Явка</div>
        <div>За ЕР</div>
      </div>
      ${rows}
    </div>
    <div class="body">${inline(s.body)}</div>
    <div class="punchline">${inline(s.punchline)}</div>
    ${footer('Источник: «Голос», ЦИК РФ', nn, total)}
  `;
}

function renderRatingsCompare(s, nn, total) {
  const column = (label, rows, avg, result, kind) => {
    const rowsHtml = rows.map((r) => `
      <div class="rc-row">
        <div class="rc-agency">${esc(r.agency)}</div>
        <div class="rc-pct">${esc(r.pct)}</div>
      </div>
    `).join('');
    return `
      <div class="rc-col ${kind}">
        <div class="rc-label">${esc(label)}</div>
        <div class="rc-rows">${rowsHtml}</div>
        <div class="rc-avg">
          <div class="rc-avg-label">Среднее</div>
          <div class="rc-avg-val">${esc(avg)}</div>
        </div>
        <div class="rc-result">${esc(result)}</div>
      </div>
    `;
  };
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="rc-disclaimer">${esc(s.disclaimer)}</div>
    <div class="rc-cols">
      ${column(s.leftLabel, s.leftRows, s.leftAvg, s.leftResult, 'past')}
      ${column(s.rightLabel, s.rightRows, s.rightAvg, s.rightResult, 'now')}
    </div>
    <div class="rc-bottom">
      <div class="rc-bottom-label">${esc(s.bottomLabel)}</div>
      <div class="rc-bottom-gap">${esc(s.bottomGap)}</div>
      <div class="rc-bottom-impl">${esc(s.bottomImplication)}</div>
    </div>
    <div class="punchline">${inline(s.punchline)}</div>
    ${footer('Источник: ВЦИОМ, Левада-центр, ФОМ (2021, 2026)', nn, total)}
  `;
}

function renderRealityFormula(s, nn, total) {
  const formula = s.formulaRows.map((r) => `
    <div class="rf-row ${esc(r.kind)}">
      <div class="rf-op">${esc(r.op)}</div>
      <div class="rf-main">
        <div class="rf-value">${esc(r.value)}</div>
        <div class="rf-meta">
          <div class="rf-label">${esc(r.label)}</div>
          <div class="rf-sub">${esc(r.sub)}</div>
        </div>
      </div>
    </div>
  `).join('');
  const polls = s.pollsRows.map((p) => `
    <div class="rf-poll-row">
      <div class="rf-poll-agency">${esc(p.agency)}</div>
      <div class="rf-poll-pct">${esc(p.pct)}</div>
    </div>
  `).join('');
  const subtitle = s.subtitle ? `<div class="subtitle">${esc(s.subtitle)}</div>` : '';
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="title">${esc(s.title)}</div>
      ${subtitle}
    </div>
    <div class="rf-formula">${formula}</div>
    <div class="rf-shpilkin-note">${esc(s.shpilkinIntro)}</div>
    <div class="rf-polls">
      <div class="rf-polls-label">${esc(s.pollsLabel)}</div>
      <div class="rf-polls-rows">${polls}</div>
      <div class="rf-polls-avg">
        <div class="rf-poll-avg-label">${esc(s.pollsAvgLabel)}</div>
        <div class="rf-poll-avg-val">${esc(s.pollsAvg)}</div>
      </div>
    </div>
    <div class="rf-punchline">${inline(s.punchline)}</div>
    ${footer('Источник: Шпилькин, «Новая газета» (21.09.2021); ВЦИОМ, Левада, ФОМ', nn, total)}
  `;
}

function renderSilentMajority(s, nn, total) {
  const subtitle = s.subtitle ? `<div class="subtitle">${esc(s.subtitle)}</div>` : '';
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="title">${esc(s.title)}</div>
      ${subtitle}
    </div>
    <div class="sm-pct">
      <div class="sm-pct-n">${esc(s.pct)}</div>
      <div class="sm-pct-label">${esc(s.label)}</div>
    </div>
    <div class="sm-bar">
      <div class="sm-bar-fill"></div>
    </div>
    <div class="sm-statement">${inline(s.statement)}</div>
    ${footer('Источник: ЦИК РФ + Шпилькин («Новая газета», 21.09.2021)', nn, total)}
  `;
}

function renderDistrictsPower(s, nn, total) {
  const buckets = s.buckets.map((b) => `
    <div class="dp-bucket ${esc(b.kind)}">
      <div class="dp-n">${esc(b.n)}</div>
      <div class="dp-info">
        <div class="dp-label">${esc(b.label)}</div>
        <div class="dp-note">${inline(b.note)}</div>
      </div>
    </div>
  `).join('');
  const kicker = s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : '';
  const subtitle = s.subtitle ? `<div class="subtitle">${esc(s.subtitle)}</div>` : '';
  return `
    ${channelBar(nn, total)}
    <div class="head">
      ${kicker}
      <div class="title">${esc(s.title)}</div>
      ${subtitle}
    </div>
    <div class="dp-hero">
      <div class="dp-big">${esc(s.big)}</div>
      <div class="dp-of">${esc(s.of)}</div>
      <div class="dp-pct">${esc(s.pct)}</div>
    </div>
    <div class="dp-buckets">${buckets}</div>
    ${footer('Источник: ЦИК РФ, «Голос»', nn, total)}
  `;
}

function renderVerdictV2(s, nn, total) {
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="kicker">${esc(s.kicker)}</div>
      <div class="title">${esc(s.title)}</div>
    </div>
    <div class="verdict-eq">
      <div class="veq-side left">
        <div class="veq-value">${esc(s.equationLeft)}</div>
        <div class="veq-sub">${inline(s.equationLeftSub)}</div>
      </div>
      <div class="veq-arrow">→</div>
      <div class="veq-side right">
        <div class="veq-value">${esc(s.equationRight)}</div>
        <div class="veq-sub">${inline(s.equationRightSub)}</div>
      </div>
    </div>
    <div class="verdict-body">${inline(s.body)}</div>
    <div class="verdict-impl">
      <div class="impl-kicker">${esc(s.implicationKicker)}</div>
      <div class="impl-text">${inline(s.implication)}</div>
    </div>
    <div class="verdict-cta-v2">
      <div class="cta-date">${esc(s.ctaDate)}</div>
      <div class="cta-line">${esc(s.ctaLine)}</div>
    </div>
    ${footer('Расчёт: данные ЦИК + анализ Шпилькина', nn, total)}
  `;
}

function renderVerdictChart(s, nn, total) {
  const SCALE = 10; // px per percent (48% → 480px, 13% → 130px)
  const groups = s.chart.map((g) => {
    const bars = g.ballots.map((b) => `
      <div class="vc-bar-wrap ${esc(b.type)}">
        <div class="vc-pct">${esc(b.pct)}</div>
        <div class="vc-bar" style="height: ${b.pctNum * SCALE}px;"></div>
        <div class="vc-bar-type">${b.type === 'list' ? 'СПИСКИ' : 'ОКРУГА'}</div>
      </div>
    `).join('');
    return `
      <div class="vc-group ${esc(g.kind)}">
        <div class="vc-group-bars">${bars}</div>
        <div class="vc-group-label">${esc(g.label)}</div>
      </div>
    `;
  }).join('');
  const subtitle = s.subtitle ? `<div class="subtitle">${esc(s.subtitle)}</div>` : '';
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="title">${esc(s.title)}</div>
      ${subtitle}
    </div>
    <div class="vc-chart">${groups}</div>
    <div class="vc-punchline">${inline(s.punchline)}</div>
    ${footer('Источники: ЦИК РФ + Шпилькин («Новая газета», 21.09.2021). Данные по округам — оценка.', nn, total)}
  `;
}

function renderOutroV2(s, nn, total) {
  const pts = s.points.map((p) => `<li>${inline(p)}</li>`).join('');
  const sources = s.sources.map((x) => `<div>· ${esc(x)}</div>`).join('');
  const handle = s.ctaHandle ? `<div class="outro-cta-handle">${esc(s.ctaHandle)}</div>` : '';
  const subtitle = s.subtitle ? `<div class="subtitle">${esc(s.subtitle)}</div>` : '';
  return `
    ${channelBar(nn, total)}
    <div class="head">
      <div class="title">${esc(s.title)}</div>
      ${subtitle}
    </div>
    <ul class="outro-points">${pts}</ul>
    <div class="outro-cta">
      <div class="outro-cta-text">${esc(s.ctaText)}</div>
      ${handle}
    </div>
    <div class="sources">
      <span class="lbl">Источники</span>
      ${sources}
    </div>
    ${footer('vyboryLLM · открытая вики + инфографика', nn, total)}
  `;
}

export function renderByType(s, nn, total) {
  switch (s.type) {
    case 'hook': return renderHook(s, nn, total);
    case 'split': return renderSplit(s, nn, total);
    case 'lost': return renderLost(s, nn, total);
    case 'districts-total': return renderDistrictsTotal(s, nn, total);
    case 'case': return renderCase(s, nn, total);
    case 'changes-2026': return renderChanges(s, nn, total);
    case 'conditions': return renderConditions(s, nn, total);
    case 'outro': return renderOutro(s, nn, total);
    case 'outro-v2': return renderOutroV2(s, nn, total);
    case 'system-intro': return renderSystemIntro(s, nn, total);
    case 'value-bomb': return renderValueBomb(s, nn, total);
    case 'districts-math': return renderDistrictsMath(s, nn, total);
    case 'sultanates': return renderSultanates(s, nn, total);
    case 'ratings-compare': return renderRatingsCompare(s, nn, total);
    case 'mandate-breakdown': return renderMandateBreakdown(s, nn, total);
    case 'turnout-reality': return renderTurnoutReality(s, nn, total);
    case 'reality-formula': return renderRealityFormula(s, nn, total);
    case 'districts-breakdown': return renderDistrictsBreakdown(s, nn, total);
    case 'districts-power': return renderDistrictsPower(s, nn, total);
    case 'verdict': return renderVerdict(s, nn, total);
    case 'verdict-v2': return renderVerdictV2(s, nn, total);
    case 'verdict-chart': return renderVerdictChart(s, nn, total);
    case 'silent-majority': return renderSilentMajority(s, nn, total);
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
  const nn = pad2(idx + 1);
  const slug = slide.type.replace(/[^a-z0-9-]+/gi, '-');
  return `${nn}-${slug}.png`;
}

async function main() {
  const data = JSON.parse(readFileSync(DATA, 'utf8'));

  await renderCarousel({
    templatePath: TEMPLATE_PATH,
    outputDir: OUT_DIR,
    slides: data.slides,
    getFilename: slugForSlide,
    renderSlide,
    label: '2021-elections',
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
