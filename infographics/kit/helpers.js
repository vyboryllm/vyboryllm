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
