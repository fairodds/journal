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


/* ===== Фильтр «1Т>1» — в 1-м тайме больше одного гола (ДОБАВЛЕНО 22.12.26 по просьбе Игоря) =====
   Колонка и фильтр ДА / НЕТ на вкладке «Футбол — все матчи», считается по счёту 1-го тайма (r.h1).
   ДА — 2 гола и больше, НЕТ — 0 или 1 гол, пусто — матч не сыгран или счёта тайма нет.
   Под таблицей — как часто это заходило в матчах, отобранных остальными фильтрами, и по всей базе.
   Кф на 1-й тайм в базе нет, поэтому ROI не считается. На «Решение» и К/М фильтр не влияет. */
(function(){
if (typeof COLS === 'undefined' || COLS.some(c => c.k === 'h1b')) return;
const h1g = r => { const m = r.sp === 'f' && r.sc && String(r.h1 || '').match(/^\s*(\d+)\s*[-:]\s*(\d+)\s*$/); return m ? +m[1] + +m[2] : null; };
const at = COLS.findIndex(c => c.k === 'oz');
COLS.splice(at < 0 ? COLS.length : at, 0, {k:'h1b', only:['fea'], l:'1Т>1', t:'txt', sel:['да','нет'], hit:'h1b'});
HIT.h1b = (g, r) => r.h1b === 'да';
if (typeof TXD === 'object') Object.entries({'1Т>1': ['1Т>1', '1H>1'], 'Фильтр 1Т>1': ['Фільтр 1Т>1', 'Filter 1H>1'], 'да': ['так', 'yes'], 'нет': ['ні', 'no'], 'ДА': ['ТАК', 'YES'], 'НЕТ': ['НІ', 'NO']}).forEach(([k, v]) => { if (!TXD[k]) TXD[k] = v; });
document.head.insertAdjacentHTML('beforeend', '<style>#tbl td.c-h1b{text-align:center}#h1st{margin-top:8px;text-align:center;font-size:12.5px;color:var(--muted)}#h1st b{color:var(--ink)}@media(min-width:900px){#h1st{text-align:left}}</style>');
let DONE = null;
function mark(){ if (DONE === DATA) return; for (const r of DATA){ const n = h1g(r); r.h1b = n == null ? null : n > 1 ? 'да' : 'нет'; } DONE = DATA; }
function stat(){
  let box = document.getElementById('h1st');
  if (!box){ box = document.createElement('div'); box.id = 'h1st'; el('pager').insertAdjacentElement('beforebegin', box); }
  box.hidden = view !== 'fea'; if (box.hidden) return;
  const all = DATA.filter(VIEWS.find(v => v[0] === 'fea')[2]);
  let rows = all;
  for (const k in filters){ if (k === 'h1b') continue; const c = COLS.find(x => x.k === k); if (c) rows = rows.filter(r => match(c, r, filters[k])); }
  if (Q) rows = rows.filter(r => [r.h, r.a, r.ch, r.dt, r.sc, r.dn].join(' ').toLowerCase().includes(Q));
  if (DQ !== 'all') rows = rows.filter(r => { const d = dayDiff(r.dt); return DQ === 't' ? d <= 0 : DQ === 'm' ? d === 1 : DQ === 'y' ? d === -1 : (d <= 0 && d >= -6); });
  const cnt = a => { const p = a.filter(r => r.h1b), y = p.filter(r => r.h1b === 'да').length; return [y, p.length, p.length ? Math.round(y / p.length * 100) + '%' : '—']; };
  const s = cnt(rows), t = cnt(all), l = (document.documentElement.lang || 'ru').slice(0, 2);
  const W = l === 'ru' ? ['1-й тайм больше 1', 'из', 'по всей базе'] : l === 'uk' ? ['1-й тайм більше 1', 'з', 'по всій базі'] : ['1st half over 1', 'of', 'whole database'];
  box.innerHTML = `${W[0]}: <b>${s[0]} ${W[1]} ${s[1]} (${s[2]})</b>` + (rows.length !== all.length ? ` · ${W[2]} ${t[2]}` : '');
}
const _r = render;
render = function(){ try { if (DATA) mark(); } catch(e){ console.error(e); } const out = _r.apply(this, arguments); try { stat(); } catch(e){ console.error(e); } return out; };
if (DATA && DATA.length){ try { buildHead(); render(); } catch(e){ console.error(e); } }
})();
