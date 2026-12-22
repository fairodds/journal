/* «Открытие дня от ЧК» — показ. V3 (21.12.26, после аудита ChatGPT).
   Приложение ничего не пересчитывает: читает зафиксированный файл дня (дата по Израилю) и вчерашний.
   Счёт для итогов берётся из текущей базы. Демо-файлы (mock) в рабочем режиме игнорируются. */
(function(){
const TZ = 'Asia/Jerusalem';
const DEMO = !!window.OD_DEMO;                         // только в демо-сборке: читать daily_demo/ и показывать пометку «Демо»
const DIR = DEMO ? './daily_test/' : '/daily/';
/* ПРОТОТИП 22.12.26: единый набор иконок вместо эмодзи */
const IC = d => `<svg class="od-i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I_ILL = IC('<path d="M3 17l5-5 4 3 9-10M21 5h-5M21 5v5"/><path d="M4 5l4 4M15 16l5 4"/>'), I_FOCUS = IC('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>');
const KINDS = {ill_f: [I_ILL, 'Аномалия дня'], ill_b: [I_ILL, 'Аномалия дня'], top: [IC('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'), 'Матч дня'],
  goals: [IC('<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/>'), 'Голевой матч дня'], eq: [IC('<path d="M12 4v16M8 20h8M4 7h16M4 7l-2.5 6a3 3 0 0 0 5 0zM20 7l-2.5 6a3 3 0 0 0 5 0z"/>'), 'Интрига дня']};
/* «Фокус дня»: событие, подпись и проверка по счёту. Вероятности приходят готовыми в файле дня (поле focus) — приложение их не считает */
const EV = {h1: ['Гол в 1-м тайме', (g, h) => h ? h[0] + h[1] > 0 : null], o15: ['Больше 1.5 голов', g => g[0] + g[1] > 1], o25: ['Больше 2.5 голов', g => g[0] + g[1] > 2], u25: ['Меньше 2.5 голов', g => g[0] + g[1] < 3], u35: ['Меньше 3.5 голов', g => g[0] + g[1] < 4],
  hg: ['Хозяева забьют', g => g[0] > 0], ag: ['Гости забьют', g => g[1] > 0], hg2: ['Хозяева забьют 2+', g => g[0] > 1], ag2: ['Гости забьют 2+', g => g[1] > 1]};
const FEW = 20, direct = ev => ev === 'o25' || ev === 'u25';   // меньше 20 матчей — малая выборка (тот же порог, что у «Аномалии рынка» в карточке)
const half = r => { const m = String(r.h1 || '').match(/^\s*(\d+)\s*[-:]\s*(\d+)\s*$/); return m ? [+m[1], +m[2]] : null; };
/* «согласуются» пишем только если это правда по числам из файла: калькулятор ±5 п.п., матчи команд не ниже −10 п.п., не меньше 6 матчей (+1 п.п. — числа в файле округлены) */
const agree = f => Math.abs(f.calc - f.mk) <= 6 && f.n >= 6 && f.w / f.n * 100 >= f.mk - 11;

/* календарь Израиля: «вчера» — предыдущая календарная дата, а не минус 24 часа (летнее/зимнее время) */
const fmt = new Intl.DateTimeFormat('en-CA', {timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit'});
const keyIL = ms => fmt.format(new Date(ms));
const prevKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10); };
const keyLocal = ms => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dm = k => k.slice(8, 10) + '.' + k.slice(5, 7);
window.OD_keys = (ms = Date.now()) => ({today: keyIL(ms), yesterday: prevKey(keyIL(ms)), local: keyLocal(ms)});

/* загрузка: успех кешируется; 404 и ошибки — повтор не раньше чем через 60 с (утром файл ещё может не появиться) */
const C = {};
function load(k){
  const c = C[k];
  if (c && (c.state === 'ok' || c.state === 'loading' || Date.now() - c.at < 60000)) return c.p || Promise.resolve(c.data);
  const e = {state: 'loading', at: Date.now(), data: null};
  e.p = fetch(DIR + k + '.json', {cache: 'no-cache'})
    .then(r => { if (r.status === 404){ e.state = 'missing'; return null; } if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(j => { if (j === null) return null; const v = valid(j, k); e.state = v ? 'ok' : 'invalid'; e.data = v; return v; })
    .catch(() => { e.state = 'error'; return null; })
    .finally(() => { e.at = Date.now(); e.p = null; });
  C[k] = e; return e.p;
}
const state = k => C[k] ? C[k].state : 'loading', failed = s => s === 'error' || s === 'invalid';
const RETRY = '<button type="button" class="od-re" data-again><span>Повторить</span></button>';
/* проверка структуры: файл — не доверенный HTML. Неверная карточка пропускается, остальные показываются */
const int = x => Number.isInteger(x) && x >= 0 && x <= 100;
function valid(j, k){
  if (!j || j.day !== k || !Array.isArray(j.picks) || typeof j.frozen_at !== 'string' || isNaN(Date.parse(j.frozen_at))) return null;
  if (!!j.mock !== DEMO) return null;                    // рабочий режим не показывает демо, демо — только демо
  const picks = j.picks.filter(p => p && KINDS[p.kind] && (p.sp === 'f' || p.sp === 'b') && Number.isFinite(p.ts) && typeof p.h === 'string' && typeof p.a === 'string'
    && (p.kind === 'goals' ? [p.lh, p.la, p.lt].every(Number.isFinite) && int(p.o25)
       : Array.isArray(p.p) && p.p.length === (p.sp === 'f' ? 3 : 2) && p.p.every(int) && (p.kind.startsWith('ill') ? (p.fav === 0 || p.fav === 1) : true)));
  const focus = (Array.isArray(j.focus) ? j.focus : []).filter(p => p && p.sp === 'f' && EV[p.ev] && Number.isFinite(p.ts) && typeof p.h === 'string' && typeof p.a === 'string' && int(p.mk) && int(p.calc)
    && Number.isInteger(p.w) && Number.isInteger(p.n) && p.w >= 0 && p.n > 0 && p.w <= p.n).slice(0, 3);
  return {day: j.day, frozen_at: j.frozen_at, picks, focus};
}
const find = p => ALL.find(r => r.sp === p.sp && r.ts === p.ts && r.h === p.h) || null;   // тот же ключ, что в boot()
const NMs = (s, k) => (typeof NM === 'function' ? NM(s, k) : s);
const pct = n => `${Number(n)}%`;
const LAB = sp => sp === 'f' ? ['П1', 'Х', 'П2'] : ['П1', 'П2'];

function status(r){
  const g = goals(r); if (g) return `<i class="od-sc">${g[0]}:${g[1]}</i>`;
  const age = Date.now() / 1000 - r.ts; if (age < 0) return '';
  return age < (r.sp === 'f' ? 3 * 3600 : 3.5 * 3600) ? '<i class="od-sc"><span>идёт</span></i>' : '<i class="od-sc od-w"><span>ожидается результат</span></i>';
}
const MORE = '<span class="od-more"><span>Подробный анализ</span></span>';
const cells = p => { const mx = Math.max(...p), L = p.length === 3 ? ['П1, %', 'Х, %', 'П2, %'] : ['П1, %', 'П2, %'];
  return `<span class="od-cells">${p.map((v, i) => `<span><small><span>${L[i]}</span></small><b class="cl${v === mx ? ' top' : ''}">${Number(v)}</b></span>`).join('')}</span>`; };
function big(p, r){
  if (p.kind === 'goals') return `<span class="od-b"><b>${Number(p.lt).toFixed(1)}</b><small><span>ожидаемых гола</span></small></span>`;
  if (p.kind === 'ill_f' || p.kind === 'ill_b'){ const i = p.fav === 0 ? 0 : p.p.length - 1;
    return `<span class="od-b"><b>${pct(p.p[i])}</b><small><span>рынок за</span></small><small class="od-nm">${esc(p.fav === 0 ? r._h : r._a)}</small></span>`; }
  return cells(p.p);
}
const names = r => `<span class="od-t">${esc(r._h)} — ${esc(r._a)}</span><span class="od-m">${esc(r._ch)} · ${hm(r.ts)} ${status(r)}</span>`;
function card(p){
  const r = find(p); if (!r) return '';
  const [ic, lb] = KINDS[p.kind];
  return `<a class="od-c" href="#/m/${r._i}"><span class="od-k">${ic}<span>${lb}</span></span>${names(r)}${big(p, r)}<span class="od-w1"><span>${why(p)}</span></span>${MORE}</a>`;
}
function focusCard(F){
  const L = F.map(f => [f, find(f)]).filter(x => x[1]); if (!L.length) return '';
  return `<a class="od-c od-f" href="#/focus"><span class="od-k">${I_FOCUS}<span>Фокус дня</span><small><span>Матчей: ${L.length}</span></small></span>${L.map(([f, r]) => `<span class="od-fm">${names(r)}
    <span class="od-b"><b>${pct(f.mk)}</b><span class="od-ev"><strong><span>${EV[f.ev][0]}</span></strong><small><span>Расчётная вероятность</span></small></span></span></span>`).join('')}
    ${L.every(([f]) => agree(f)) ? '<span class="od-w1"><span>Рынок, калькулятор и статистика согласуются.</span></span>' : ''}${L.some(([f]) => f.n < FEW) ? `<span class="od-w1 od-few"><span>Историческая частота — по малой выборке: меньше ${FEW} матчей.</span></span>` : ''}${MORE}</a>`;
}

/* итог вчера: первоначальная оценка (из файла) рядом с фактом. Никаких «ошибок модели»:
   показываем, какой исход сыграл и какую вероятность ему давали. Рынок и модель подписаны по-разному. */
function outcome(sp, g){ if (sp === 'f') return g[0] > g[1] ? 0 : g[0] === g[1] ? 1 : 2; return g[0] > g[1] ? 0 : 1; }
function yRow(p){
  const r = find(p), [ic] = KINDS[p.kind];
  const names = r ? `${esc(r._h)} — ${esc(r._a)}` : `${esc(NMs(p.h, 't'))} — ${esc(NMs(p.a, 't'))}`;
  const g = r && goals(r);
  if (!g) return `<div class="od-yr"><span class="od-yk">${ic}</span><span class="od-yt"><b>${names}</b><small><span>${r ? 'результат ещё не внесён в базу' : 'матч не найден в текущей базе'}</span></small></span></div>`;
  let est, fact, shown, all;
  if (p.kind === 'goals'){
    const t = g[0] + g[1], over = t >= 3, po = p.o25, pu = 100 - po;
    est = `<span>Оценка модели: больше 2.5 — ${po}%, меньше 2.5 — ${pu}%</span>`;
    fact = `<span>Итог: голов ${t}, ${over ? 'больше 2.5' : 'меньше 2.5'} — по оценке ${over ? po : pu}%</span>`;
    shown = over ? po : pu; all = [po, pu];
  } else {
    const o = outcome(p.sp, g), L = LAB(p.sp);
    est = `<span>Оценка рынка:</span> ${p.p.map((v, i) => `${L[i]} ${pct(v)}`).join(' · ')}`;
    fact = `<span>Итог: ${L[o]}, по оценке ${pct(p.p[o])}</span>`;
    shown = p.p[o]; all = p.p;
  }
  const mx = Math.max(...all), uniq = all.filter(v => v === mx).length === 1;
  const tag = uniq && shown === mx ? `<i class="od-tag"><span>это был самый вероятный исход по оценке</span></i>` : '';
  return `<a class="od-yr" href="#/m/${r._i}"><span class="od-yk">${ic}</span><span class="od-yt"><b>${esc(r._h)} ${g[0]}:${g[1]} ${esc(r._a)}</b><small>${est}</small><small>${fact}</small>${tag}</span></a>`;
}

function yFocus(f){
  const r = find(f), nm = r ? `${esc(r._h)} — ${esc(r._a)}` : `${esc(NMs(f.h, 't'))} — ${esc(NMs(f.a, 't'))}`, g = r && goals(r), ok = g ? EV[f.ev][1](g, half(r)) : null;
  if (ok == null) return `<div class="od-yr"><span class="od-yk">${I_FOCUS}</span><span class="od-yt"><b>${nm}</b><small><span>${r ? 'результат ещё не внесён в базу' : 'матч не найден в текущей базе'}</span></small></span></div>`;
  return `<a class="od-yr" href="#/m/${r._i}"><span class="od-yk">${I_FOCUS}</span><span class="od-yt"><b>${esc(r._h)} ${g[0]}:${g[1]} ${esc(r._a)}</b><small><span>${EV[f.ev][0]}</span></small><small><span>Расчётная вероятность: ${f.mk}%</span></small><i class="od-tag${ok ? '' : ' no'}"><span>${ok ? 'Событие произошло' : 'Событие не произошло'}</span></i></span></a>`;
}
window.openDayHtml = function(sp){
  const K = OD_keys(), T = C[K.today] && C[K.today].data, Y = C[K.yesterday] && C[K.yesterday].data;
  const mine = j => j ? j.picks.filter(p => p.sp === sp) : [];
  const foc = T && sp === 'f' ? focusCard(T.focus) : '', yfoc = Y && sp === 'f' ? Y.focus.map(yFocus) : [];
  const cards = [foc].concat(mine(T).map(card)).filter(Boolean), rows = yfoc.concat(mine(Y).map(yRow)).filter(Boolean);
  const when = T ? new Date(T.frozen_at).toLocaleTimeString('ru-RU', {timeZone: TZ, hour: '2-digit', minute: '2-digit'}) : '';
  const tzNote = K.local !== K.today ? ` <small class="od-tz"><span>по времени Израиля</span></small>` : '';
  const st = state(K.today), hourIL = +new Intl.DateTimeFormat('en-GB', {timeZone: TZ, hour: '2-digit', hourCycle: 'h23'}).format(new Date());
  const none = T ? 'Сегодня подходящих матчей для рубрик нет.' : st === 'loading' ? 'Загрузка…' : failed(st) ? 'Не удалось загрузить открытие дня. Проверьте интернет.' : hourIL < 12 ? 'Открытие дня появится утром.' : 'Сегодня открытие дня не зафиксировано.';
  const n = ALL.filter(r => r.sp === sp && localDay(r.ts) === today0()).length;
  return `<section class="od" aria-label="Открытие дня от ЧК">
    <div class="od-h"><h2><span>Открытие дня от ЧК</span> · ${dm(K.today)}${tzNote}</h2>${DEMO ? '<small class="od-demo"><span>ДЕМО — не настоящая фиксация</span></small>' : when ? `<small><span>зафиксировано</span> ${when}</small>` : ''}</div>
    ${cards.length ? `<div class="od-s">${cards.join('')}</div>` : `<p class="od-none"><span>${none}</span></p>${!T && failed(st) ? RETRY : ''}`}
    <p class="od-n">Статистика и оценка рынка, не рекомендация.</p></section>
    <a class="od-all" href="#/list" data-today><span>Все матчи сегодня · ${n}</span></a>
    <section class="od od-yy" aria-label="Итог вчерашнего открытия"><div class="od-h"><h2><span>Итог вчерашнего открытия</span> · ${dm(K.yesterday)}</h2></div>
    ${rows.length ? `<div class="od-y">${rows.join('')}</div>` : `<p class="od-none"><span>${state(K.yesterday) === 'loading' ? 'Загрузка…' : failed(state(K.yesterday)) ? 'Не удалось загрузить вчерашние итоги.' : 'За вчера зафиксированной аналитики нет.'}</span></p>`}</section>`;
};

/* ошибка сети или повреждённый файл — это не «матчей нет»: так и пишем, с кнопкой повтора; при возврате в приложение и появлении сети пробуем сами */
function again(){ const K = OD_keys(); [K.today, K.yesterday].forEach(k => { if (C[k] && C[k].state !== 'ok' && C[k].state !== 'loading') delete C[k]; }); if (location.hash === '#/focus') viewFocus(); else if (['', '#', '#/'].includes(location.hash)) viewHome(); }
document.addEventListener('click', e => { if (e.target.closest('[data-again]')) again(); });
addEventListener('online', () => { if (failed(state(OD_keys().today))) again(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && C[OD_keys().today] && C[OD_keys().today].state !== 'ok' && Date.now() - C[OD_keys().today].at > 60000) again(); });

/* ---------- экран «Главная» ---------- */
window.viewHome = function(){
  const K = OD_keys(), home = () => !location.hash || location.hash === '#' || location.hash === '#/';
  $('app').innerHTML = `${BANNER}<header class="ls"><div class="hrow">${SPORTSW()}</div></header><main class="home"></main>`;
  const put = () => { const m = document.querySelector('#app main.home'); if (m && home()) m.innerHTML = window.openDayHtml(sport); };
  document.querySelectorAll('#app [data-sp]').forEach(b => b.onclick = () => { sport = b.dataset.sp; saveUi(); viewHome(); });
  Promise.all([load(K.today), load(K.yesterday)]).then(put); put();
};
document.addEventListener('click', e => { if (e.target.closest('[data-today]')){ day = 0; onlyIll = false; saveUi(); } });

/* ---------- экран «Фокус дня» ---------- */
window.viewFocus = function(){
  const K = OD_keys(), draw = () => { if (location.hash !== '#/focus') return;
    FROM = '#/'; const T = C[K.today] && C[K.today].data, L = T ? T.focus.map(f => [f, find(f)]).filter(x => x[1]) : [];
    const bar = (n, v, x) => `<div class="pb"><div class="r"><span>${n}</span><b>${x ? `<small><span>${x}</span></small> ` : ''}${v}%</b></div><div class="tr"><i style="width:${v}%"></i></div></div>`;
    $('app').innerHTML = HEAD('Фокус дня', dm(K.today), {back: true}) + `<main><p class="note" style="padding:2px 4px">Матчи, где рынок, калькулятор голов и статистика команд показывают почти одно и то же. Не больше трёх в день.</p>${L.map(([f, r]) => {
      const also = T.picks.filter(p => p.sp === f.sp && p.ts === f.ts && p.h === f.h);
      return `<section class="box fd">${names(r)}${also.length ? `<div class="od-also">${also.map(p => `<i class="od-tag">${KINDS[p.kind][0]}<span>${KINDS[p.kind][1]}</span></i>`).join('')}</div>` : ''}
        <div class="fd-ev"><span><b><span>${EV[f.ev][0]}</span></b><small><span>Расчётная вероятность</span></small></span><strong>${f.mk}%</strong></div>
        ${bar(direct(f.ev) ? 'Рынок без маржи' : 'Рыночная модель, откалиброванная', f.mk)}${bar('Калькулятор голов', f.calc)}${bar('Историческая частота', Math.round(f.w / f.n * 100), `${f.w} из ${f.n}`)}
        ${f.n < FEW ? `<p class="warn">Малая выборка: меньше ${FEW} матчей. Частота неустойчива.</p>` : ''}
        <a class="od-all" href="#/m/${r._i}" data-from><span>Подробный анализ</span></a></section>`; }).join('') || (failed(state(K.today)) ? `<div class="empty"><span>Не удалось загрузить открытие дня. Проверьте интернет.</span></div>${RETRY}` : '<div class="empty"><span>Сегодня подходящих матчей для рубрик нет.</span></div>')}
      ${L.length ? `<details class="info lgd"><summary>ⓘ Откуда эти числа</summary><dl>${[['Расчётная вероятность', 'Это оценка рыночной модели. Калькулятор и частота её не меняют, они только проверяют отбор.'],
        ['Рыночная модель, откалиброванная', 'Из котировок рынка убрана наценка, по ним рассчитаны ожидаемые голы и шанс события. Затем внесена поправка по матчам 2018–2021 годов. Для тотала 2.5 поправки нет: он берётся прямо из рынка.'],
        ['Калькулятор голов', 'Отдельная модель: голы команд дома и в гостях за 5 завершённых сезонов.'],
        ['Историческая частота', 'Как часто это событие было в последних матчах этих команд в базе, до 10 на команду.']].map(([a, b]) => `<div><dt><span>${a}</span></dt><dd>${b}</dd></div>`).join('')}</dl></details>` : ''}
      <p class="note" style="text-align:center">Это статистика, а не гарантия результата.</p></main>`; };
  load(K.today).then(draw); if (C[K.today] && C[K.today].data) draw();
};
document.addEventListener('click', e => { if (e.target.closest('[data-from]')) FROM = '#/focus'; });

const css = document.createElement('style'); css.textContent = `
.od{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 0 8px;margin:10px 0 12px}
.od-h{display:flex;align-items:baseline;justify-content:space-between;gap:4px 8px;padding:0 12px 8px;flex-wrap:wrap}
.od-h h2{margin:0;font-size:15px;font-weight:800;color:var(--lime)}
.od-h small{color:var(--muted);font-size:12px}
.od-tz{font-weight:500}
.od-demo{color:#ffd166 !important;font-weight:700}
.od-s{display:flex;flex-direction:column;gap:8px;padding:0 12px 2px}
.od-c{background:var(--cell);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:3px;color:var(--ink);text-decoration:none;min-width:0}
.od-k{font-size:13px;font-weight:700;color:var(--lime);display:flex;align-items:center;gap:6px}
.od-k>small{margin-left:auto;color:var(--muted);font-weight:500;font-size:12px}
.od-i{flex:none}
.od-t{font-size:15px;font-weight:700;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.od-m{font-size:12px;color:var(--muted);overflow-wrap:anywhere}
.od-sc{font-style:normal;color:var(--ink);font-weight:700;margin-left:4px}
.od-w{color:var(--muted)}
.od-b{display:flex;align-items:baseline;gap:4px 6px;margin-top:4px;min-width:0;flex-wrap:wrap}
.od-b b{font-size:24px;font-weight:800}
.od-f .od-b{align-items:center;gap:12px;flex-wrap:nowrap}
.od-f .od-b b{font-size:32px;color:var(--lime);line-height:1.1}
.od-ev{display:flex;flex-direction:column;min-width:0}.od-ev strong{font-size:15px;font-weight:700}
.od-b small{font-size:12px;color:var(--muted)}
.od-fm{display:flex;flex-direction:column;gap:3px}.od-fm+.od-fm{border-top:1px solid var(--line);padding-top:8px;margin-top:6px}
.od-cells{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;margin-top:6px}
.od-cells>span{display:flex;flex-direction:column;gap:3px;text-align:center}.od-cells small{font-size:11px;font-weight:700;color:var(--muted)}
.od-cells .cl{background:var(--card2)}.od-cells .cl.top{background:var(--lime)}
.od-w1{font-size:12px;line-height:1.45;color:var(--muted);margin-top:4px}
.od-more{font-size:13px;font-weight:700;color:var(--lime);margin-top:4px;min-height:24px;display:flex;align-items:center}
.od-more::after,.od-all::after{content:'›';margin-left:6px;font-size:1.15em;line-height:1}
.od-all{display:flex;align-items:center;justify-content:center;min-height:46px;padding:8px 14px;border-radius:14px;border:1px solid var(--lime);color:var(--lime);font-size:15px;font-weight:700;text-align:center}
.od-re{margin:0 12px 8px;min-height:44px;padding:0 18px;border-radius:12px;border:1px solid var(--lime);background:none;color:var(--lime);font-weight:700}
.od-few{color:#f2d56b}
.od-none{margin:0 12px 4px;font-size:13px;color:var(--muted);line-height:1.45}
.home{gap:12px !important;padding-bottom:16px}.home .od{margin:0}
.od-also{display:flex;flex-wrap:wrap;gap:6px}.od-tag{display:inline-flex;align-items:center;gap:4px}.od-tag .od-i{width:13px;height:13px}.od-tag.no{color:var(--red-d)}
.fd .od-t{font-size:18px}
.fd-ev{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--cell);border-radius:12px;padding:12px 14px}
.fd-ev>span{display:flex;flex-direction:column;gap:2px;min-width:0}.fd-ev b{font-size:16px}.fd-ev small{font-size:12px;color:var(--muted)}.fd-ev strong{font-size:34px;line-height:1;color:var(--lime);font-weight:800}
.pb .r small{color:var(--muted);font-weight:500;font-size:12px}
.od-why h2{display:flex;align-items:center;gap:6px}
.od-y{margin:0 12px}
.od-yr{display:flex;align-items:flex-start;gap:8px;padding:9px 0;min-height:44px;color:var(--ink);text-decoration:none;border-bottom:1px solid var(--line)}
.od-yr:last-child{border-bottom:0}
.od-yk{flex:none;width:20px;text-align:center;padding-top:1px}
.od-yt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.od-yt b{font-size:13px;overflow-wrap:anywhere}
.od-yt small{font-size:12px;color:var(--muted);line-height:1.35}
.od-tag{align-self:flex-start;margin-top:3px;font-style:normal;font-size:11px;font-weight:700;padding:2px 8px;border-radius:9px;border:1px solid var(--line);color:var(--lime)}
.od-n{margin:6px 12px 0;font-size:11px;color:var(--muted)}
.od-why h2{color:var(--lime)}
.od-why .note{margin-top:4px}`;
document.head.appendChild(css);

/* ДОБАВЛЕНО 22.12.26 по просьбе Игоря: в карточке матча — почему он попал в «Открытие дня».
   Только показ: читает тот же зафиксированный файл дня, отбор и расчёты не меняются. */
function why(p){   // ИЗМЕНЕНО 22.12.26 (Игорь): одна короткая фраза
  const main = p.tier !== 'reserve';
  if (p.kind === 'ill_f' || p.kind === 'ill_b') {   // причина — по типу аномалии: A — фаворит ниже и по рейтингу, и в таблице; B — равные команды (баскетбол), а рынок явно за одну
    const r = find(p), t = p.type || (r && ILL(r) || {}).kind;   // в файлах до 23.12 типа нет — берём по той же функции ILL
    return t === 'A' ? 'Рынок считает фаворитом команду, которая ниже соперника и по рейтингу, и в таблице.'
      : t === 'B' ? 'Команды одной категории и рядом в таблице, но рынок явно выделяет одну из них.' : 'Оценка рынка расходится с рейтингом и таблицей.'; }
  if (p.kind === 'top') return 'Обе команды — гранды или середняки, явного фаворита у рынка нет.';
  if (p.kind === 'goals') return `Больше всего ожидаемых голов ${main ? 'в 10 главных лигах сегодня' : 'сегодня вне 10 главных лиг'}: ${Number(p.lt).toFixed(1)}.`;
  return `Самые близкие шансы хозяев и гостей ${main ? 'в 10 главных лигах сегодня' : 'сегодня вне 10 главных лиг'}: ${p.p[0]}% и ${p.p[p.p.length - 1]}%.`;
}
function whyHtml(p){
  const [ic, lb] = KINDS[p.kind];
  return `<section class="box od-why"><h2>${ic} <span>${lb}</span></h2><p class="note"><span>${why(p)}</span></p></section>`;
}
const focusWhy = f => `<section class="box od-why"><h2>${I_FOCUS}<span>Фокус дня</span></h2><div class="fd-ev"><span><b><span>${EV[f.ev][0]}</span></b><small><span>Расчётная вероятность</span></small></span><strong>${f.mk}%</strong></div>${agree(f) ? '<p class="note"><span>Рынок, калькулятор и статистика согласуются.</span></p>' : ''}</section>`;
const origM = viewMatch;
viewMatch = function(r){ origM(r);
  const K = OD_keys();
  load(K.today).then(T => {
    if (!T || location.hash !== '#/m/' + r._i) return;
    const same = x => x.sp === r.sp && x.ts === r.ts && x.h === r.h, ps = T.picks.filter(same), f = T.focus.find(same); if (!ps.length && !f) return;
    const hero = document.querySelector('#app .match-hero'); if (!hero || document.querySelector('#app .od-why')) return;
    hero.insertAdjacentHTML('afterend', (f ? focusWhy(f) : '') + ps.map(whyHtml).join(''));   // матч в нескольких рубриках — показываем каждую причину
  });
};

})();
