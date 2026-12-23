/* «Открытие дня от ЧК» — показ. V3 (21.12.26, после аудита ChatGPT).
   Приложение ничего не пересчитывает: читает зафиксированный файл дня (дата по Израилю) и вчерашний.
   Счёт для итогов берётся из текущей базы. Демо-файлы (mock) в рабочем режиме игнорируются. */
(function(){
const TZ = 'Asia/Jerusalem';
const DEMO = !!window.OD_DEMO;                         // только в демо-сборке: читать daily_demo/ и показывать пометку «Демо»
const DIR = DEMO ? '/daily_demo/' : '/daily/';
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
/* Главная — коротко: что за матч, одно число, одна строка. Полные объяснения — в карточке матча и на экране «Фокус дня» */
const longDate = k => { const t = new Date(k + 'T12:00:00Z'), l = window.APP_LANG || 'ru'; try { return t.toLocaleDateString(l === 'en' ? 'en-GB' : l, {timeZone: 'UTC', day: 'numeric', month: 'long'}); } catch(e){ return dm(k); } };
const names = r => `<span class="od-t">${esc(r._h)} — ${esc(r._a)}</span><span class="od-m">${esc(r._ch)} · ${hm(r.ts)} ${status(r)}</span>`;
const head = (ic, lb, right) => `<span class="od-k">${ic}<span>${lb}</span>${right ? `<small>${right}</small>` : ''}</span>`;
const line = r => `<span class="od-t2"><span>${esc(r._h)}</span><span>${esc(r._a)}</span></span>`;
const cells = p => { const L = p.length === 3 ? ['П1', 'Х', 'П2'] : ['П1', 'П2'];
  return `<span class="od-cells">${p.map((v, i) => `<span><small><span>${L[i]}</span></small><b>${pct(v)}</b></span>`).join('')}</span>`; };
const val = (n, t, w) => `<span class="od-p"><span class="od-ev"><span><span>${t}</span></span>${w ? `<small><span>${w}</span></small>` : ''}</span><b>${n}</b></span>`;
const illType = p => { const r = find(p); return p.type || (r && ILL(r) || {}).kind; };   // в файлах до 23.12 типа нет — берём по той же функции ILL
/* «Матч дня» с 23.12.26 — матч с ясным перевесом (в файле есть fav). Старые файлы без fav показываются как раньше. Переводы — здесь же, чтобы не трогать i18n.js */
const TX = {
  s: {ru: 'Выше и в рейтинге, и в таблице', uk: 'Вище і в рейтингу, і в таблиці', en: 'Higher in both rating and table', es: 'Por encima en ranking y tabla', pt: 'Acima no ranking e na tabela', de: 'In Rating und Tabelle vorn', fr: 'Devant au ranking et au classement', it: 'Più in alto in ranking e classifica', pl: 'Wyżej w rankingu i w tabeli', tr: 'Hem sıralamada hem tabloda üstte'},
  w: {ru: 'Рынок, рейтинг и таблица указывают на одну и ту же команду.', uk: 'Ринок, рейтинг і таблиця вказують на одну й ту саму команду.', en: 'The market, the rating and the table all point to the same team.', es: 'El mercado, el ranking y la tabla señalan al mismo equipo.', pt: 'O mercado, o ranking e a tabela apontam para a mesma equipe.', de: 'Markt, Rating und Tabelle zeigen auf dasselbe Team.', fr: 'Le marché, le ranking et le classement désignent la même équipe.', it: 'Mercato, ranking e classifica indicano la stessa squadra.', pl: 'Rynek, ranking i tabela wskazują tę samą drużynę.', tr: 'Piyasa, sıralama ve tablo aynı takımı gösteriyor.'}};
const tx = k => TX[k][window.APP_LANG] || TX[k].ru;
const isFav = p => p.kind === 'top' && (p.fav === 0 || p.fav === 1);
const short = p => { const t = illType(p); return t === 'A' ? 'Фаворит ниже в рейтинге и таблице' : t === 'B' ? 'Команды равны, но рынок явно за одну' : 'Рынок расходится с рейтингом и таблицей'; };
function card(p){
  const r = find(p); if (!r) return '';
  const [ic, lb] = KINDS[p.kind], ill = p.kind === 'ill_f' || p.kind === 'ill_b';
  const body = ill ? val(pct(p.p[p.fav === 0 ? 0 : p.p.length - 1]), p.fav === 0 ? 'Победа хозяев' : 'Победа гостей', 'Оценка рынка') + `<span class="od-few"><span>${short(p)}</span></span>`
    : isFav(p) ? val(pct(p.p[p.fav === 0 ? 0 : p.p.length - 1]), p.fav === 0 ? 'Победа хозяев' : 'Победа гостей', 'Оценка рынка') + `<span class="od-few"><span>${tx('s')}</span></span>`
    : p.kind === 'goals' ? val(Number(p.lt).toFixed(1), 'ожидаемых гола') : cells(p.p);
  return `<a class="od-c" href="#/m/${r._i}">${head(ic, lb, `${hm(r.ts)} ${status(r)}`)}<span class="od-m">${esc(r._ch)}</span>${line(r)}${body}<span class="od-more"><span>Подробнее</span></span></a>`;
}
function focusCard(F){
  const L = F.map(f => [f, find(f)]).filter(x => x[1]); if (!L.length) return '';
  const one = L.length === 1, few = L.some(([f]) => f.n < FEW);
  return `<a class="od-c od-f" href="#/focus">${head(I_FOCUS, 'Фокус дня', one ? `${hm(L[0][1].ts)} ${status(L[0][1])}` : `<span>Матчей: ${L.length}</span>`)}${L.map(([f, r]) => `<span class="od-fm">
    <span class="od-m">${esc(r._ch)}${one ? '' : ` · ${hm(r.ts)} ${status(r)}`}</span>${line(r)}${val(pct(f.mk), EV[f.ev][0], 'Расчётная вероятность')}</span>`).join('')}
    ${few ? '<span class="od-few"><span>Небольшая историческая выборка</span></span>' : ''}<span class="od-more"><span>Подробнее</span></span></a>`;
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
  const tag = uniq && shown === mx ? `<i class="od-tag q"><span>это был самый вероятный исход по оценке</span></i>` : '';
  return `<a class="od-yr" href="#/m/${r._i}"><span class="od-yk">${ic}</span><span class="od-yt"><b>${esc(r._h)} ${g[0]}:${g[1]} ${esc(r._a)}</b><small>${est}</small><small>${fact}</small>${tag}</span></a>`;
}

function yFocus(f){
  const r = find(f), nm = r ? `${esc(r._h)} — ${esc(r._a)}` : `${esc(NMs(f.h, 't'))} — ${esc(NMs(f.a, 't'))}`, g = r && goals(r), ok = g ? EV[f.ev][1](g, half(r)) : null;
  if (ok == null) return `<div class="od-yr"><span class="od-yk">${I_FOCUS}</span><span class="od-yt"><b>${nm}</b><small><span>${r ? 'результат ещё не внесён в базу' : 'матч не найден в текущей базе'}</span></small></span></div>`;
  return `<a class="od-yr" href="#/m/${r._i}"><span class="od-yk">${I_FOCUS}</span><span class="od-yt"><b>${esc(r._h)} ${g[0]}:${g[1]} ${esc(r._a)}</b><small><span>${EV[f.ev][0]}</span></small><small><span>Расчётная вероятность: ${f.mk}%</span></small><i class="od-tag${ok ? '' : ' no'}"><span>${ok ? 'Событие произошло' : 'Событие не произошло'}</span></i></span></a>`;
}
const mine = (j, sp) => j ? j.picks.filter(p => p.sp === sp) : [];
function todayCards(sp){
  const T = (C[OD_keys().today] || {}).data; if (!T) return [];
  return [sp === 'f' ? focusCard(T.focus) : ''].concat(mine(T, sp).map(card)).filter(Boolean);
}
function yHtml(sp){
  const K = OD_keys(), Y = C[K.yesterday] && C[K.yesterday].data, ys = state(K.yesterday), yOpen = !!document.querySelector('.od-yd[open]');
  const rows = (Y && sp === 'f' ? Y.focus.map(yFocus) : []).concat(mine(Y, sp).map(yRow)).filter(Boolean);
  return `<details class="od-yd"${yOpen ? ' open' : ''}><summary>${IC('<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7.5V12l3 2"/>')}<span><span>Итоги вчера</span><small>${longDate(K.yesterday)}</small></span></summary>
    ${rows.length ? `<div class="od-y">${rows.join('')}</div>` : `<p class="od-none"><span>${ys === 'loading' ? 'Загрузка…' : failed(ys) ? 'Не удалось загрузить вчерашние итоги.' : 'За вчера зафиксированной аналитики нет.'}</span></p>`}</details>`;
}
window.openDayHtml = function(sp){
  const K = OD_keys(), T = C[K.today] && C[K.today].data;
  const cards = todayCards(sp);
  const when = T ? new Date(T.frozen_at).toLocaleTimeString('ru-RU', {timeZone: TZ, hour: '2-digit', minute: '2-digit'}) : '';
  const tzNote = K.local !== K.today ? ` <small class="od-tz"><span>по времени Израиля</span></small>` : '';
  const st = state(K.today), hourIL = +new Intl.DateTimeFormat('en-GB', {timeZone: TZ, hour: '2-digit', hourCycle: 'h23'}).format(new Date());
  const none = T ? 'Сегодня подходящих матчей для рубрик нет.' : st === 'loading' ? 'Загрузка…' : failed(st) ? 'Не удалось загрузить открытие дня. Проверьте интернет.' : hourIL < 12 ? 'Открытие дня появится утром.' : 'Сегодня открытие дня не зафиксировано.';
  const n = ALL.filter(r => r.sp === sp && localDay(r.ts) === today0()).length;
  return `<section class="od" aria-label="Открытие дня от ЧК">
    <div class="od-h"><h2><span>Сегодня</span></h2><span class="od-d">${longDate(K.today)}${tzNote}</span>${DEMO ? '<small class="od-demo"><span>ДЕМО — не настоящая фиксация</span></small>' : ''}</div>
    ${cards.length ? `<div class="od-s">${cards.join('')}</div>` : `<div class="od-c"><p class="od-none"><span>${none}</span></p>${!T && failed(st) ? RETRY : ''}</div>`}</section>
    <a class="od-all" href="#/list" data-today><span>Все матчи сегодня</span><i>${n}</i></a>
    ${yHtml(sp)}
    <p class="od-n"><span>Аналитическая оценка, не рекомендация.</span>${when && !DEMO ? `<br><span>зафиксировано</span> ${when}` : ''}</p>`;
};

/* ошибка сети или повреждённый файл — это не «матчей нет»: так и пишем, с кнопкой повтора; при возврате в приложение и появлении сети пробуем сами */
function again(){ const K = OD_keys(); [K.today, K.yesterday].forEach(k => { if (C[k] && C[k].state !== 'ok' && C[k].state !== 'loading') delete C[k]; }); if (location.hash === '#/focus') viewFocus(); else if (['', '#', '#/'].includes(location.hash)) viewHome(); }
document.addEventListener('click', e => { if (e.target.closest('[data-again]')) again(); });
addEventListener('online', () => { if (failed(state(OD_keys().today))) again(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && C[OD_keys().today] && C[OD_keys().today].state !== 'ok' && Date.now() - C[OD_keys().today].at > 60000) again(); });

/* ---------- экран «Главная» ---------- */
/* ИЗМЕНЕНО 23.12.26 (Игорь): пока «Открытия дня» нет, на Главной — страница матчей, внизу «Итоги вчера».
   Как только файл дня появился, Главная сама возвращается к обычному виду. Отбор и расчёты не меняются. */
const home = () => ['', '#', '#/'].includes(location.hash);
let fromCard = false;                                    // вернулись из карточки — день и фильтр в списке не сбрасываем
addEventListener('hashchange', e => { fromCard = /#\/(m\/|calc)/.test(e.oldURL); if (!home()) window.HOME_LIST = false; }, true);
window.homeYesterday = () => yHtml(sport);
window.viewHome = function(){
  const K = OD_keys();
  const draw = () => {
    if (!home()) return;
    const st = state(K.today), wait = st === 'loading';
    if (wait && window.HOME_LIST) return;                // повторная проверка в фоне: список не дёргаем
    if (!wait && !todayCards(sport).length){
      if (!window.HOME_LIST && !fromCard){ day = 0; onlyIll = false; }
      window.HOME_LIST = true; viewList(); return;
    }
    if (window.HOME_LIST){ window.HOME_LIST = false; onlyIll = false; day = 0; window.scrollTo(0, 0); }
    $('app').innerHTML = `${BANNER}<header class="ls hm"><div class="hrow">${SPORTSW()}</div></header><main class="home">${window.openDayHtml(sport)}</main>`;
    document.querySelectorAll('#app [data-sp]').forEach(b => b.onclick = () => { sport = b.dataset.sp; saveUi(); viewHome(); });
  };
  const a = load(K.today), b = load(K.yesterday); draw();
  Promise.all([a, b]).then(draw);
};
/* пока на Главной список — раз в минуту тихо проверяем, не вышло ли «Открытие дня» */
setInterval(() => {
  if (!window.HOME_LIST || !home() || document.visibilityState !== 'visible') return;
  const k = OD_keys().today; if (C[k] && C[k].state === 'ok') return;
  load(k).then(d => { if (d && home() && window.HOME_LIST && !document.querySelector('.msheet.on')) viewHome(); });
}, 61000);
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
.home{gap:12px !important;padding-bottom:20px}
header.ls.hm{border-bottom:0}
.od-h{display:flex;align-items:baseline;gap:2px 8px;padding:2px 2px 10px;flex-wrap:wrap}
.od-h{justify-content:space-between}
.od-demo{flex-basis:100%;margin-left:0 !important}
.od-h h2{margin:0;font-size:20px;font-weight:600;color:var(--ink)}
.od-d{font-size:14px;color:var(--muted)}
.od-h>small{margin-left:auto;color:var(--muted);font-size:12px}
.od-tz{font-size:12px}
.od-demo{color:#ffd166 !important}
.od-s{display:flex;flex-direction:column;gap:12px}
.od-c{background:var(--card);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:8px;color:var(--ink);text-decoration:none;min-width:0}
.od-k{font-size:14px;font-weight:500;color:var(--lime);display:flex;align-items:center;gap:8px}
.od-k .od-i{color:var(--lime)}
.od-k>small{margin-left:auto;font-size:13px;font-weight:400;color:var(--muted);text-align:right}
.od-i{flex:none}
.od-t{font-size:15px;font-weight:600;line-height:1.3;overflow-wrap:anywhere}
.od-t1{font-weight:500}
.od-m{font-size:13px;color:var(--muted);overflow-wrap:anywhere}
.od-sc{font-style:normal;color:var(--ink);margin-left:4px}
.od-w{color:var(--muted)}
.od-fm{display:flex;flex-direction:column;gap:6px}
.od-fm+.od-fm{border-top:6px solid var(--bg);margin:10px -16px 0;padding:16px 16px 0}
.od-t2{display:flex;flex-direction:column;font-size:20px;font-weight:600;line-height:1.25;overflow-wrap:anywhere}
.od-p{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:6px;border-top:1px solid var(--line);padding-top:12px}
.od-p>b{font-size:44px;font-weight:700;line-height:1;color:var(--lime);flex:none}
.od-ev{display:flex;flex-direction:column;gap:2px;min-width:0;font-size:15px}
.od-ev small{font-size:13px;color:var(--muted)}
.od-few{font-size:13px;color:var(--muted)}
.od-more{color:var(--lime);font-weight:500;font-size:15px;display:flex;align-items:center;justify-content:space-between;min-height:28px}
.od-more::after,.od-all::after{content:'';flex:none;width:7px;height:7px;border-right:2px solid currentColor;border-top:2px solid currentColor;transform:rotate(45deg);margin:0 3px 0 10px}
.od-cells{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;margin-top:2px}
.od-cells>span{display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--card2);border-radius:10px;padding:8px 4px}
.od-cells small{font-size:12px;color:var(--muted)}.od-cells b{font-size:22px;font-weight:600;line-height:1.2}
.od-all{display:flex;align-items:center;justify-content:center;min-height:48px;padding:8px 16px;border-radius:16px;border:1px solid var(--line);color:var(--ink);font-size:15px;font-weight:500;text-align:center;text-decoration:none}
.home>.od-all{background:var(--lime);border-color:var(--lime);color:var(--lime-d);min-height:52px}
.od-all i{font-style:normal;opacity:.7;margin-left:8px}
.od-re{align-self:flex-start;min-height:44px;padding:0 18px;border-radius:12px;border:1px solid var(--lime);background:none;color:var(--lime);font-weight:500}
.od-none{margin:0;font-size:14px;color:var(--muted);line-height:1.45}
.od-yd{background:var(--card);border-radius:16px;padding:0 16px}
.od-yd summary{display:flex;align-items:center;gap:12px;min-height:64px;font-size:15px;font-weight:500;cursor:pointer;list-style:none}
.od-yd summary>span{display:flex;flex-direction:column;gap:2px}.od-yd summary .od-i{color:var(--lime);width:20px;height:20px}
.od-yd summary::-webkit-details-marker{display:none}
.od-yd summary small{font-size:13px;font-weight:400;color:var(--muted)}
.od-yd summary::after{content:'';margin-left:auto;width:8px;height:8px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg) translate(-2px,-2px)}
.od-yd[open] summary::after{transform:rotate(225deg)}
.od-yd .od-none{padding-bottom:16px}
.od-also{display:flex;flex-wrap:wrap;gap:6px}.od-tag{display:inline-flex;align-items:center;gap:4px}.od-tag .od-i{width:13px;height:13px}.od-tag.no{color:var(--red-d)}.od-tag.q{color:var(--muted)}
.fd .od-t{font-size:18px}
.fd-ev{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 0}
.fd-ev>span{display:flex;flex-direction:column;gap:2px;min-width:0}.fd-ev b{font-size:16px;font-weight:600}.fd-ev small{font-size:12px;color:var(--muted)}.fd-ev strong{font-size:40px;line-height:1;color:var(--lime);font-weight:700}
.pb .r small{color:var(--muted);font-weight:500;font-size:12px}
.od-why h2{display:flex;align-items:center;gap:6px}
.od-y{border-top:1px solid var(--line)}
.od-yr{display:flex;align-items:flex-start;gap:8px;padding:9px 0;min-height:44px;color:var(--ink);text-decoration:none;border-bottom:1px solid var(--line)}
.od-yr:last-child{border-bottom:0}
.od-yk{flex:none;width:20px;text-align:center;padding-top:1px;color:var(--muted)}
.od-yt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.od-yt b{font-size:14px;font-weight:500;overflow-wrap:anywhere}
.od-yt small{font-size:12px;color:var(--muted);line-height:1.35}
.od-tag{align-self:flex-start;margin-top:3px;font-style:normal;font-size:12px;font-weight:500;padding:2px 8px;border-radius:9px;border:1px solid var(--line);color:var(--lime)}
.od-n{margin:2px 4px 0;font-size:12px;color:var(--muted);text-align:center}
.od-why h2 .od-i{color:var(--lime)}
.od-why .note{margin-top:4px}`;
document.head.appendChild(css);

/* ДОБАВЛЕНО 22.12.26 по просьбе Игоря: в карточке матча — почему он попал в «Открытие дня».
   Только показ: читает тот же зафиксированный файл дня, отбор и расчёты не меняются. */
function why(p){   // ИЗМЕНЕНО 22.12.26 (Игорь): одна короткая фраза
  const main = p.tier !== 'reserve';
  if (p.kind === 'ill_f' || p.kind === 'ill_b') {   // причина — по типу аномалии: A — фаворит ниже и по рейтингу, и в таблице; B — равные команды (баскетбол), а рынок явно за одну
    const t = illType(p);
    return t === 'A' ? 'Рынок считает фаворитом команду, которая ниже соперника и по рейтингу, и в таблице.'
      : t === 'B' ? 'Команды одной категории и рядом в таблице, но рынок явно выделяет одну из них.' : 'Оценка рынка расходится с рейтингом и таблицей.'; }
  if (isFav(p)) return tx('w');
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
