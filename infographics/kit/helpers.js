/**
 * kit/helpers.js — общие хелперы для всех каруселей.
 * Используются и в Node-контексте (построение HTML-строк), и можно инлайнить
 * в page.evaluate, если нужен тот же esc внутри браузера.
 */

/** HTML-эскейп для безопасного инжекта значений из data.json в innerHTML. */
export function esc(x) {
  return String(x ?? '').replace(/[&<>"]/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[ch]));
}

/** Пропустить значение как есть — для whitelisted полей с inline HTML (<strong>, <br>). */
export function inline(x) {
  return String(x ?? '');
}

/** '01', '02', ..., '99'. */
export function pad2(n) {
  return String(n).padStart(2, '0');
}

/**
 * Брендовая шапка для всех каруселей: 🗳️🧠 + VYBORY LLM + page-chip.
 * Стили в kit/base.css (.s-channel). Канон описан в brand/README.md.
 *
 * @param {number} nn — номер текущего слайда (1-based).
 * @param {number} total — всего слайдов.
 */
export function channelBar(nn, total) {
  return `
    <div class="s-channel">
      <span class="brand">🗳️🧠</span>
      <span>vybory</span><span class="tag">LLM</span>
      <span class="spacer"></span>
      <span class="nn">${nn} / ${total}</span>
    </div>
  `;
}
