/* ===== «Онлайн-решение» — ТЕСТ (добавлено 09.12.26)
   В перерыве футбольного матча: похожие матчи из базы Бет-Базы (140 тыс.) — такой же счёт 1-го тайма,
   близкие П1 / П2 / тотал до матча — дают честный кф на исход матча и на гол во 2-м тайме.
   Данные кладёт бот (online_ht.py) в base/data/online.json: ключ «дд.мм.гг|хозяева|гости» (названия из ratings_db).
   Поля: ht счёт тайма, n похожих матчей, f1 fx f2 честные П1 Х П2, tl линия тотала, ftb честный ТБ,
   b1 bx b2 btb — кф bet365 в перерыве. Итог считается по счёту матча из base.json.
   ИЗМЕНЕНО 09.12.26 (вечер): кнопка «⚡ Онлайн» показывает ТОЛЬКО матчи со ставкой «ДА»,
   в ячейке — одна ставка, кф bet365, честный кф и число похожих матчей; остальные колонки
   в онлайн-таблице скрыты; если ставок нет — у кнопки просто нет цифры. */
(function(){
const ONL_EDGE = 1.05, ONL_MAX = 1.35, ONL_SAFE = 1.25, ONL_MIN_N = 300;   // как в online_ht.py бота
let ONL = {};
const T = {
  'Онлайн-решение': ['Онлайн-рішення', 'Live decision'],
  'ТЕСТ': ['ТЕСТ', 'TEST'],
  'ждёт перерыва': ['чекає перерви', 'waits for half-time'],
  'нет кф бука': ['немає кф бука', 'no bookmaker odds'],
  'перерыв': ['перерва', 'half-time'],
  'Похожих матчей в базе': ['Схожих матчів у базі', 'Similar matches in the database'],
  'такой же счёт 1-го тайма, П1 и тотал до матча ±7%': ['такий самий рахунок 1-го тайму, П1 і тотал до матчу ±7%', 'same half-time score, home odds and total before kick-off ±7%'],
  'Ставка': ['Ставка', 'Bet'],
  'честный': ['чесний', 'fair'],
  'bet365 в перерыве': ['bet365 у перерві', 'bet365 at half-time'],
  'гол во 2-м тайме': ['гол у 2-му таймі', 'goal in the 2nd half'],
  'Итог': ['Підсумок', 'Result'],
  'Подробно': ['Детально', 'Details'],
  'Это тест.': ['Це тест.', 'This is a test.'],
  'Честные кф посчитаны по базе Бет-Базы. Кф bet365 — живые, снятые ботом в перерыве. «ДА» будет, когда бук даёт на 5% и больше выше честного и похожих матчей не меньше 300. Результаты теста — отдельно, в общий счёт сайта они не идут.':
    ['Чесні кф пораховано за базою Бет-Бази. Кф bet365 — живі, зняті ботом у перерві. «ТАК» буде, коли бук дає на 5% і більше вище чесного і схожих матчів не менше 300. Результати тесту — окремо, у загальний рахунок сайту вони не йдуть.',
     'Fair odds are computed from the Bet-Baza database. bet365 odds are live, taken by the bot at half-time. A «YES» appears when the bookmaker pays 5% or more above fair and there are at least 300 similar matches. Test results are kept separately and do not count towards the site’s totals.'],
  'ДА': ['ТАК', 'YES'], 'НЕТ': ['НІ', 'NO'],
  'Ставок пока нет': ['Ставок поки немає', 'No bets yet'],
  'похожих': ['схожих', 'similar'],
  'мало похожих матчей — решения нет': ['замало схожих матчів — рішення немає', 'too few similar matches — no decision'],
  'Онлайн-решение — ТЕСТ': ['Онлайн-рішення — ТЕСТ', 'Live decision — TEST'],
  'В перерыве футбольного матча агент ищет в базе похожие матчи: такой же счёт 1-го тайма и близкие кф до матча. По ним считает честный кф на исход и на гол во 2-м тайме и сравнивает с кф bet365 в перерыве. Колонка в тестовом режиме.':
    ['У перерві футбольного матчу агент шукає в базі схожі матчі: такий самий рахунок 1-го тайму і близькі кф до матчу. За ними рахує чесний кф на результат і на гол у 2-му таймі та порівнює з кф bet365 у перерві. Колонка в тестовому режимі.',
     'At half-time of a football match the agent looks for similar matches in the database: the same half-time score and similar pre-match odds. From them it computes fair odds on the result and on a goal in the 2nd half and compares them with bet365 half-time odds. The column is in test mode.']
};
const L = () => (document.documentElement.lang || 'ru').slice(0, 2);
// ИЗМЕНЕНО 13.12.26: новые языки (ES PT DE FR IT PL TR) — через общий перевод сайта (i18n.js)
const S = s => { const t = T[s]; if (!t) return s; const l = L(); return l === 'uk' ? t[0] : l === 'en' ? t[1] : (l !== 'ru' && typeof tx === 'function') ? tx(s) : s; };
const MKT = m => typeof tok === 'function' ? tok(m) : m;   // П1 / Х / ТБ1.5 — на языке сайта
if (typeof TXD === 'object') Object.entries(T).forEach(([k, v]) => { if (!TXD[k]) TXD[k] = v; });
// ИЗМЕНЕНО 09.12.26: ключ — дата и исходные названия команд (r.h переводится на язык сайта)
// ИЗМЕНЕНО 13.12.26: дата по Израилю (_dt0), как в online.json — tz.js меняет r.dt под часовой пояс
const key = r => String(r._dt0 || r.dt).slice(0, 8) + '|' + (r._o ? r._o.h : r.h) + '|' + (r._o ? r._o.a : r.a);
const f2o = v => v == null ? '—' : (v >= 10 ? v.toFixed(1) : v.toFixed(2));
/* сигнал: рынок, где bet365 даёт ≥ честный × 1.05 (лучший по перевесу) */
function sig(o){
  if (!o || o.n < ONL_MIN_N) return null;
  if (o.btb && o.btb > o.ftb * ONL_SAFE) return null;   // линия снята до гола и застыла
  const mg = o.b1 && o.bx && o.b2 ? 1 / o.b1 + 1 / o.bx + 1 / o.b2 : 0, ok = mg >= 0.98 && mg <= 1.2;
  const m = [['1', 'П1', ok && o.b1, o.f1], ['x', 'Х', ok && o.bx, o.fx], ['2', 'П2', ok && o.b2, o.f2], ['tb', 'ТБ' + o.tl, o.btb, o.ftb]]
    .filter(x => x[2] && x[2] >= x[3] * ONL_EDGE && x[2] <= x[3] * ONL_MAX).sort((a, b) => b[2] / b[3] - a[2] / a[3]);
  return m[0] || null;
}
// ИЗМЕНЕНО 09.12.26: итог — по счёту матча из базы сайта
const won = (o, s, r) => { const g = goals(r); if (!g) return null; const ht = String(o.ht).split(':').map(Number);
  return s[0] === 'tb' ? g[0] + g[1] > ht[0] + ht[1] : s[0] === '1' ? g[0] > g[1] : s[0] === 'x' ? g[0] === g[1] : g[0] < g[1]; };
const played = r => !!r.sc;

let FIRST = null;   // один ряд на матч (в базе матч бывает в нескольких стратегиях)
// ИЗМЕНЕНО 09.12.26: в онлайн-таблицу попадают только матчи со ставкой «ДА»
const isOnl = r => { if (r.sp === 'b' || !sig(ONL[key(r)])) return false; if (!FIRST){ FIRST = new Map(); DATA.forEach(x => { const k = key(x); if (x.sp !== 'b' && sig(ONL[k]) && !FIRST.has(k)) FIRST.set(k, x._i); }); } return FIRST.get(key(r)) === r._i; };
VIEWS.push(['onl', '⚡ Онлайн', isOnl]);
COLS.splice(COLS.findIndex(c => c.k === 'pair') + 1, 0, {k:'onl', only:['onl'], l:'Онлайн-решение', lh:'<small class="tst">ТЕСТ</small>', t:'txt onl', sep:true, nofilter:true,
  get: r => { const o = ONL[key(r)]; if (!o) return played(r) ? '—' : S('ждёт перерыва'); const s = sig(o); return s ? S('ДА') + ' ' + MKT(s[1]) : o.ht; }});

const _render = render;
render = function(){
  _render.apply(this, arguments);
  const n = DATA.filter(isOnl).length;
  const ob = el('onlb'); if (ob){ ob.hidden = !Object.keys(ONL).length; ob.setAttribute('aria-pressed', view === 'onl'); el('onlc').textContent = n || ''; }
  const tbl = el('tbl'), tb = tbl.tBodies[0]; if (!tb) return;
  // ИЗМЕНЕНО 09.12.26: в онлайн-таблице видны только колонки до «Онлайн-решения» включительно
  tbl.querySelectorAll('[data-oh]').forEach(c => { c.style.display = ''; c.removeAttribute('data-oh'); });
  if (view === 'onl'){
    const td0 = tb.querySelector('td.onl');
    if (td0){ const ci = td0.cellIndex, nc = td0.parentElement.cells.length;
      tbl.querySelectorAll('tr').forEach(tr => { if (tr.cells.length !== nc) return;
        [...tr.cells].forEach((c, i) => { if (i > ci){ c.style.display = 'none'; c.setAttribute('data-oh', ''); } }); }); }
  }
  tb.querySelectorAll('tr[data-pin]').forEach(tr => {
    const td = tr.querySelector('td.onl'); if (!td) return;
    const r = DATA[+tr.dataset.pin]; if (!r) return;
    const o = ONL[key(r)];
    if (!o){ td.innerHTML = played(r) ? '<span class="onm">—</span>' : `<span class="onm">⏱ ${S('ждёт перерыва')}</span>`; return; }
    const s = sig(o), hasBk = o.b1 || o.bx || o.b2 || o.btb;
    if (s){
      const w = played(r) ? won(o, s, r) : null;
      if (w !== null) td.classList.add(w ? 'hit' : 'onl-l');
      td.innerHTML = `<button type="button" class="obtn" data-i="${r._i}"><b>${S('ДА')} — ${MKT(s[1])} @${f2o(s[2])}</b><small>${S('перерыв')} ${o.ht} · ${S('честный')} ${f2o(s[3])} · ${S('похожих')} ${o.n}${w === null ? '' : w ? ' ✓' : ' ✕'}</small></button>`;
    } else {
      td.innerHTML = `<button type="button" class="obtn" data-i="${r._i}"><b>${o.ht}</b> <span class="onm">${hasBk ? S('НЕТ') : S('нет кф бука')}</span><small>${MKT('П1')} ${f2o(o.f1)} · ${MKT('Х')} ${f2o(o.fx)} · ${MKT('П2')} ${f2o(o.f2)}</small></button>`;
    }
  });
};

/* шторка */
document.head.insertAdjacentHTML('beforeend', `<style>
#onlb[aria-pressed=true]{background:var(--lime);color:var(--lime-ink);border-color:var(--lime)}#onlb .onlc{opacity:.7;font-variant-numeric:tabular-nums}
th small.tst,.otst{display:inline-block;font:700 9.5px var(--f-ui);letter-spacing:.04em;padding:1px 5px;border-radius:4px;background:#e0a526;color:#1b1300;margin-top:2px}
td.onl{min-width:170px}
.obtn{all:unset;cursor:pointer;display:block;line-height:1.25;font-size:12px}
.obtn b{font-weight:700}.obtn small{display:block;font-size:11px;color:var(--muted);white-space:nowrap}
td.hit .obtn small{color:#e8ffe9}
td.onl-l{background:rgba(198,40,40,.18)}
.onm{color:var(--muted);font-size:11.5px;white-space:nowrap}
.obtn:focus-visible{outline:2px solid var(--lime);outline-offset:2px}
.otbl th,.otbl td{white-space:nowrap}.otbl td:first-child{white-space:normal}.otbl td.p{color:var(--hit);font-weight:700}.otbl td.ok{font-weight:700}
</style>`);
document.body.insertAdjacentHTML('beforeend', '<div class="dsh" id="osh" hidden role="dialog" aria-modal="true" aria-labelledby="osht"><div class="dbox" style="width:min(560px,100%)"><div class="dhead"><b id="osht"></b><button type="button" class="dx" id="osx" aria-label="Закрыть">×</button></div><div class="dbody" id="osb"></div></div></div>');
let OB = null;
function oshow(r){
  const o = ONL[key(r)]; if (!o) return; OB = r;
  const s = sig(o), pl = played(r);
  el('osht').innerHTML = `${esc(r.h)} — ${esc(r.a)} <span class="otst">${S('ТЕСТ')}</span><small>${S('Онлайн-решение')} · ${S('перерыв')} ${o.ht}</small>`;
  const rows = [['1', 'П1', o.b1, o.f1], ['x', 'Х', o.bx, o.fx], ['2', 'П2', o.b2, o.f2], ['tb', 'ТБ' + o.tl + ' · ' + S('гол во 2-м тайме'), o.btb, o.ftb]]
    .map(([k, lab, b, f]) => { const plus = b && b >= f * ONL_EDGE && b <= f * ONL_MAX, w = pl && won(o, [k], r);
      return `<tr><td>${lab}</td><td>${f2o(f)}</td><td class="${plus ? 'p' : ''}">${b ? f2o(b) : '—'}</td><td class="${w ? 'ok' : ''}">${pl ? (w ? '✓' : '') : '…'}</td></tr>`; }).join('');
  const verd = o.n < ONL_MIN_N ? `<span class="dbig dno" style="font-size:18px">${S('мало похожих матчей — решения нет')}</span>`
    : s ? `<span class="dbig dyes">${S('ДА')} · ${MKT(s[1])} @${f2o(s[2])}</span>` : `<span class="dbig dno">${(o.b1 || o.bx || o.b2 || o.btb) ? S('НЕТ') : S('нет кф бука')}</span>`;
  el('osb').innerHTML = `<div class="dverd">${verd}</div>
<div class="dstep">${S('Похожих матчей в базе')}: <b>≈${o.n}</b> (${S('такой же счёт 1-го тайма, П1 и тотал до матча ±7%')})</div>
<div class="dpb"><table class="otbl"><tr><th>${S('Ставка')}</th><th>${S('честный')}</th><th>bet365</th><th>${S('Итог')}</th></tr>${rows}</table></div>
<div class="dstep" style="margin-top:10px"><b>${S('Это тест.')}</b> ${S('Честные кф посчитаны по базе Бет-Базы. Кф bet365 — живые, снятые ботом в перерыве. «ДА» будет, когда бук даёт на 5% и больше выше честного и похожих матчей не меньше 300. Результаты теста — отдельно, в общий счёт сайта они не идут.')}</div>`;
  el('osh').hidden = false; document.body.style.overflow = 'hidden'; el('osx').focus();
}
function ohide(){ el('osh').hidden = true; document.body.style.overflow = ''; const b = OB && document.querySelector(`.obtn[data-i="${OB._i}"]`); OB = null; if (b) b.focus(); }
el('osx').addEventListener('click', ohide);
el('osh').addEventListener('click', e => { if (e.target.id === 'osh') ohide(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !el('osh').hidden) ohide(); });
el('onlb').addEventListener('click', () => { PIN = null; view = view === 'onl' ? 'fea' : 'onl'; DQ = view === 'onl' ? 'all' : defDQ(); syncDQ(); page = 0; buildTabs(); render(); });
document.addEventListener('click', e => { const b = e.target.closest('button.obtn'); if (!b) return;
  const r = DATA.find(x => x._i === +b.dataset.i); if (r) oshow(r); });

fetch('base/data/online.json', {cache: 'no-store'}).then(x => x.ok ? x.json() : {}).catch(() => ({}))
  
  .then(j => { ONL = j || {}; FIRST = null; if (DATA.length) render(); });
})();
