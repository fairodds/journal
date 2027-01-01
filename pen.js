/* ===== Буква «П» в правом верхнем углу счёта: в матче был пенальти (01.01.27). Данные: поле pn строки base.json, пишет бот. Нет буквы — пенальти не было или по лиге нет данных ===== */
(function(){
'use strict';
Object.assign(TXD, {'Буква «П» у счёта': ['Літера «П» біля рахунку', 'The letter “P” by the score'],
  'В матче был пенальти, забитый или нет. Серия пенальти после матча не считается. Если буквы нет, пенальти не было или по этой лиге нет данных.': ['У матчі був пенальті, забитий чи ні. Серія пенальті після матчу не рахується. Якщо літери немає, пенальті не було або по цій лізі немає даних.', 'There was a penalty in the match, scored or missed. Penalty shoot-outs do not count. No letter means there was no penalty or there is no data for this league.']});
const st = document.createElement('style');
st.textContent = `.pnw{position:relative}.pnm{position:absolute;top:2px;right:6px;color:#f0b94a;font:700 11px/1 Arial,sans-serif;pointer-events:none}
.msc .pnm{top:-3px;right:-11px;font-size:11px}:root[data-theme=light] .pnm{color:#a86400}`;
document.head.appendChild(st);
const has = r => r && r.sp !== 'b' && r.pn && r.sc;
function deco(){ document.querySelectorAll('#tbl tbody tr[data-pin], #cards article.mc[data-pin]').forEach(t => {
  if (t.querySelector('.pnm') || !has(DATA[+t.dataset.pin])) return;
  const s = t.tagName === 'TR' ? t.querySelector('.sct') : t.querySelector('.msc'), w = s && (t.tagName === 'TR' ? s.closest('td') : s); if (!w) return;
  const b = document.createElement('span'); b.className = 'pnm'; b.textContent = LANG === 'ru' || LANG === 'uk' ? 'П' : 'P';
  w.classList.add('pnw'); w.appendChild(b); }); }
const _r = render; render = function(){ const v = _r.apply(this, arguments); deco(); return v; };
const cw = document.getElementById('cards'); if (cw) new MutationObserver(deco).observe(cw, {childList:true});
const ab = document.querySelector('#v-about article.about dl');
if (ab) ab.insertAdjacentHTML('beforeend', '<dt>Буква «П» у счёта</dt><dd>В матче был пенальти, забитый или нет. Серия пенальти после матча не считается. Если буквы нет, пенальти не было или по этой лиге нет данных.</dd>');
deco(); if (typeof applyLangDom === 'function') applyLangDom();
})();
