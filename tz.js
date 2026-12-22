/* ===== Часовой пояс (ДОБАВЛЕНО 13.12.26 по просьбе Игоря: «неудобно тем, кто в России и в других странах») =====
   В base.json время матча записано по Израилю (dt «дд.мм.гг ЧЧ:ММ», dn — день недели).
   Этот файл пересчитывает dt и dn из ts (точное время матча) в выбранный пояс — только для показа
   и для кнопок «Сегодня / Завтра / Вчера». Исходные значения сохраняются в _dt0 / _dn0:
   по ним decision.js («Проверка по дню») и online.js (ключ матча) работают как раньше —
   расчёты от пояса не зависят.
   По умолчанию — время устройства («Моё время»). Выбор хранится в этом браузере (fk_tz).
   Подключается последним скриптом страницы (после online.js). */
(function(){
const ZONES = [
  ['auto', 'Моё время', 'Мій час', 'My time'],
  ['Asia/Jerusalem', 'Израиль', 'Ізраїль', 'Israel'],
  ['Europe/Kyiv', 'Киев', 'Київ', 'Kyiv'],
  ['Europe/Moscow', 'Москва', 'Москва', 'Moscow'],
  ['Europe/Minsk', 'Минск', 'Мінськ', 'Minsk'],
  ['Europe/Berlin', 'Берлин / Варшава', 'Берлін / Варшава', 'Berlin / Warsaw'],
  ['Europe/London', 'Лондон', 'Лондон', 'London'],
  ['Asia/Almaty', 'Алматы', 'Алмати', 'Almaty'],
  ['Asia/Tashkent', 'Ташкент', 'Ташкент', 'Tashkent'],
  ['Asia/Tbilisi', 'Тбилиси / Баку', 'Тбілісі / Баку', 'Tbilisi / Baku'],
  ['America/New_York', 'Нью-Йорк', 'Нью-Йорк', 'New York'],
  ['UTC', 'UTC', 'UTC', 'UTC'],
];
const DN = {Mon:'пн', Tue:'вт', Wed:'ср', Thu:'чт', Fri:'пт', Sat:'сб', Sun:'вс'};
let Z = 'auto';
try { const s = localStorage.getItem('fk_tz'); if (s && ZONES.some(z => z[0] === s)) Z = s; } catch(e){}
const zone = () => { if (Z !== 'auto') return Z; try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jerusalem'; } catch(e){ return 'Asia/Jerusalem'; } };
let FMT = null, FMTZ = null;
function parts(ms){
  const z = zone();
  if (FMTZ !== z){
    try { FMT = new Intl.DateTimeFormat('en-GB', {timeZone: z, year:'2-digit', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', weekday:'short', hourCycle:'h23'}); }
    catch(e){ FMT = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Jerusalem', year:'2-digit', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', weekday:'short', hourCycle:'h23'}); }
    FMTZ = z;
  }
  const o = {}; FMT.formatToParts(new Date(ms)).forEach(p => { o[p.type] = p.value; });
  if (o.hour === '24') o.hour = '00';
  return o;
}
/* dt/dn каждой строки — в выбранном поясе; исходные — в _dt0/_dn0 */
let DONE_FOR = null, DONE_Z = null;
function apply(force){
  if (typeof DATA === 'undefined' || !DATA || !DATA.length) return;
  if (!force && DONE_FOR === DATA && DONE_Z === zone()) return;
  for (const r of DATA){
    if (r._dt0 === undefined){ r._dt0 = r.dt; r._dn0 = r.dn; }
    if (!r.ts){ r.dt = r._dt0; r.dn = r._dn0; continue; }
    const p = parts(r.ts * 1000);
    r.dt = `${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute}`;
    r.dn = DN[p.weekday] || r._dn0;
  }
  DONE_FOR = DATA; DONE_Z = zone();
}
/* «Сегодня / Завтра / Вчера» — по календарю выбранного пояса */
window.dayDiff = function(dt){
  const m = String(dt).match(/^(\d\d)\.(\d\d)\.(\d\d)/); if (!m) return 99;
  const t = parts(Date.now());
  return Math.round((Date.UTC(2000 + +m[3], +m[2] - 1, +m[1]) - Date.UTC(2000 + +t.year, +t.month - 1, +t.day)) / 86400000);
};
/* перед каждой отрисовкой — пересчёт (делается один раз на загрузку и на смену пояса) */
const _render = render;
render = function(){ try { apply(false); } catch(e){ console.error(e); } return _render.apply(this, arguments); };

/* выбор пояса — рядом с переключателем языка */
const lng = () => (typeof LANG !== 'undefined' && LANG === 'uk') ? 2 : (typeof LANG !== 'undefined' && LANG === 'en') ? 3 : 1;
function fill(sel){
  const L = lng(), cur = sel.value || Z;
  sel.innerHTML = ZONES.map(z => `<option value="${z[0]}">${z[L]}${z[0] === 'auto' ? ' (' + zone().split('/').pop().replace(/_/g, ' ') + ')' : ''}</option>`).join('');
  sel.value = cur;
  sel.setAttribute('aria-label', ['', 'Часовой пояс', 'Часовий пояс', 'Time zone'][L]);
  sel.title = sel.getAttribute('aria-label');
}
function mount(){
  const lsw = document.querySelector('.lsw'); if (!lsw || document.getElementById('tzsel')) return;
  const st = document.createElement('style');
  st.textContent = '#tzsel{margin:0 2px;padding:5px 6px;border:1px solid rgba(255,255,255,.16);border-radius:8px;background:transparent;color:#eef3ef;font:600 12px var(--f-ui,system-ui);max-width:150px;cursor:pointer}#tzsel option{color:#0a110c;background:#fff}@media (max-width:760px){#tzsel{align-self:flex-start;margin:6px 0 2px 12px}}';
  document.head.appendChild(st);
  const sel = document.createElement('select'); sel.id = 'tzsel';
  lsw.insertAdjacentElement('afterend', sel);
  fill(sel);
  sel.addEventListener('change', () => {
    Z = sel.value; try { localStorage.setItem('fk_tz', Z); } catch(e){}
    fill(sel); apply(true);
    try { buildHead(); render(); } catch(e){}
    try { renderFilters(); renderCombo(); } catch(e){}
  });
  document.querySelectorAll('.lsw button').forEach(b => b.addEventListener('click', () => setTimeout(() => fill(sel), 0)));
  // ДОБАВЛЕНО 13.12.26: язык теперь выбирается списком (i18n.js)
  document.addEventListener('change', e => { if (e.target && e.target.id === 'lsel') setTimeout(() => fill(sel), 0); });
}
mount();
/* если база успела загрузиться раньше этого файла — перерисовать уже в нужном поясе */
if (typeof DATA !== 'undefined' && DATA && DATA.length){ try { apply(true); render(); } catch(e){} }
})();

/* ===== Прогноз «1Т>1» в форме «Создать фильтр» (ДОБАВЛЕНО 22.12.26 по просьбе Игоря) =====
   Галочка рядом с П1, ТБ2.5, ОЗ-да… (только футбол). Зашло — если в 1-м тайме 2 гола и больше.
   Кф на 1-й тайм в базе нет, поэтому, как у «ТС», показываем только сколько раз зашло, без ROI.
   В самой таблице ничего не меняется: колонки 1Т>1 там нет (решение Игоря 22.12.26). */
(function(){
const box = document.getElementById('mkbets');
if (!box || typeof betOut !== 'function' || box.querySelector('input[value="ht1"]')) return;
const h1g = r => { const m = r.sp === 'f' && r.sc && String(r.h1 || '').match(/^\s*(\d+)\s*[-:]\s*(\d+)\s*$/); return m ? +m[1] + +m[2] : null; };
MK.ht1 = '1Т>1';
if (typeof TXD === 'object' && !TXD['1Т>1']) TXD['1Т>1'] = ['1Т>1', '1H>1'];
const oz = box.querySelector('input[value="oz"]'), lab = '<label><input type="checkbox" value="ht1">1Т&gt;1</label>';
if (oz) oz.closest('label').insertAdjacentHTML('afterend', lab); else box.insertAdjacentHTML('beforeend', lab);
const _out = betOut, _stat = betStat, _rf = renderFilters;
betOut = function(bet, r, f){ if (bet !== 'ht1') return _out(bet, r, f); const n = h1g(r); return n == null ? null : n > 1 ? 'w' : 'l'; };
betStat = function(f, bet){
  bet = bet || betsOf(f)[0]; if (bet !== 'ht1') return _stat(f, bet);
  let cnt = 0, n = 0, w = 0;
  for (const r of DATA){ if (!fMatch(f, r)) continue; cnt++; const x = betOut('ht1', r, f); if (x){ n++; if (x === 'w') w++; } }
  return {cnt, n, w, roi: null};
};
/* раздел «Фильтры»: рядом с прогнозом — сколько раз зашло */
renderFilters = function(){
  _rf.apply(this, arguments);
  const L = mySF(), trs = el('ftb').rows;
  L.forEach((f, i) => { const j = betsOf(f).indexOf('ht1'); if (j < 0 || !trs[i]) return;
    const c = trs[i].cells[trs[i].cells.length - 1].querySelectorAll('.chip')[j], s = betStat(f, 'ht1');
    if (c && s.n) c.insertAdjacentHTML('beforeend', `<span> · ${s.w}/${s.n} (${Math.round(s.w / s.n * 100)}%)</span>`); });
};
if (DATA && DATA.length && !el('v-filters').hidden) renderFilters();
if (DATA && DATA.length && !el('v-combo').hidden) renderCombo();
})();
