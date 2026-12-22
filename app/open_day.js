/* «Открытие дня от ЧК» — показ. V3 (21.12.26, после аудита ChatGPT).
   Приложение ничего не пересчитывает: читает зафиксированный файл дня (дата по Израилю) и вчерашний.
   Счёт для итогов берётся из текущей базы. Демо-файлы (mock) в рабочем режиме игнорируются. */
(function(){
const TZ = 'Asia/Jerusalem';
const DEMO = !!window.OD_DEMO;                         // только в демо-сборке: читать daily_demo/ и показывать пометку «Демо»
const DIR = DEMO ? '/daily_demo/' : '/daily/';
const KINDS = {ill_f: ['🧩', 'Аномалия дня'], ill_b: ['🧩', 'Аномалия дня'], top: ['⭐', 'Матч дня'], goals: ['⚽', 'Голевой матч дня'], eq: ['⚖️', 'Интрига дня']};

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
/* проверка структуры: файл — не доверенный HTML. Неверная карточка пропускается, остальные показываются */
const int = x => Number.isInteger(x) && x >= 0 && x <= 100;
function valid(j, k){
  if (!j || j.day !== k || !Array.isArray(j.picks) || typeof j.frozen_at !== 'string' || isNaN(Date.parse(j.frozen_at))) return null;
  if (!!j.mock !== DEMO) return null;                    // рабочий режим не показывает демо, демо — только демо
  const picks = j.picks.filter(p => p && KINDS[p.kind] && (p.sp === 'f' || p.sp === 'b') && Number.isFinite(p.ts) && typeof p.h === 'string' && typeof p.a === 'string'
    && (p.kind === 'goals' ? [p.lh, p.la, p.lt].every(Number.isFinite) && int(p.o25)
       : Array.isArray(p.p) && p.p.length === (p.sp === 'f' ? 3 : 2) && p.p.every(int) && (p.kind.startsWith('ill') ? (p.fav === 0 || p.fav === 1) : true)));
  return {day: j.day, frozen_at: j.frozen_at, picks};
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
function big(p, r){
  if (p.kind === 'goals') return `<b>${Number(p.lt).toFixed(1)}</b><small><span>ожидаемых гола</span></small>`;
  if (p.kind === 'ill_f' || p.kind === 'ill_b'){ const i = p.fav === 0 ? 0 : p.p.length - 1;
    return `<b>${pct(p.p[i])}</b><small><span>рынок за</span></small><small class="od-nm">${esc(p.fav === 0 ? r._h : r._a)}</small>`; }
  return `<b>${p.p.map(Number).join(' · ')}</b><small><span>${p.p.length === 3 ? 'П1 · Х · П2, %' : 'П1 · П2, %'}</span></small>`;
}
function card(p){
  const r = find(p); if (!r) return '';
  const [ic, lb] = KINDS[p.kind];
  return `<a class="od-c" href="#/m/${r._i}"><span class="od-k">${ic} <span>${lb}</span></span><span class="od-t">${esc(r._h)} — ${esc(r._a)}</span>
    <span class="od-m">${esc(r._ch)} · ${hm(r.ts)} ${status(r)}</span><span class="od-b">${big(p, r)}</span></a>`;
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

window.openDayHtml = function(sp){
  const K = OD_keys(), T = C[K.today] && C[K.today].data, Y = C[K.yesterday] && C[K.yesterday].data;
  const mine = j => j ? j.picks.filter(p => p.sp === sp) : [];
  const cards = mine(T).map(card).filter(Boolean), rows = mine(Y).map(yRow).filter(Boolean);
  if (!cards.length && !rows.length) return '';
  const when = T ? new Date(T.frozen_at).toLocaleTimeString('ru-RU', {timeZone: TZ, hour: '2-digit', minute: '2-digit'}) : '';
  const tzNote = K.local !== K.today ? ` <small class="od-tz"><span>по времени Израиля</span></small>` : '';
  const dots = cards.length > 1 ? `<div class="od-dots" aria-hidden="true">${cards.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : '';
  return `<section class="od${cards.length === 1 ? ' od-one' : ''}" aria-label="Открытие дня от ЧК">
    <div class="od-h"><h2><span>Открытие дня от ЧК</span> · ${dm(K.today)}${tzNote}</h2>${DEMO ? '<small class="od-demo"><span>ДЕМО — не настоящая фиксация</span></small>' : when ? `<small><span>зафиксировано</span> ${when}</small>` : ''}</div>
    ${cards.length ? `<div class="od-s" tabindex="0">${cards.join('')}</div>${dots}` : ''}
    ${rows.length ? `<details class="od-y"><summary><span>Итог вчерашнего открытия</span> · ${dm(K.yesterday)} · ${rows.length}</summary>${rows.join('')}</details>` : ''}
    <p class="od-n">Статистика и оценка рынка, не рекомендация.</p></section>`;
};

const css = document.createElement('style'); css.textContent = `
.od{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 0 8px;margin:10px 0 12px}
.od-h{display:flex;align-items:baseline;justify-content:space-between;gap:4px 8px;padding:0 12px 8px;flex-wrap:wrap}
.od-h h2{margin:0;font-size:15px;font-weight:800;color:var(--lime)}
.od-h small{color:var(--muted);font-size:12px}
.od-tz{font-weight:500}
.od-demo{color:#ffd166 !important;font-weight:700}
.od-s{display:grid;grid-auto-flow:column;grid-auto-columns:82%;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 12px 2px;scrollbar-width:none;outline:none}
.od-s:focus-visible{box-shadow:0 0 0 2px var(--lime) inset;border-radius:12px}
.od-s::-webkit-scrollbar{display:none}
.od-one .od-s{grid-auto-columns:100%}
.od-c{scroll-snap-align:start;background:var(--cell);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:3px;color:var(--ink);text-decoration:none;min-width:0}
.od-k{font-size:12px;font-weight:700;color:var(--lime)}
.od-t{font-size:14px;font-weight:700;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.od-m{font-size:12px;color:var(--muted);overflow-wrap:anywhere}
.od-sc{font-style:normal;color:var(--ink);font-weight:700;margin-left:4px}
.od-w{color:var(--muted)}
.od-b{display:flex;align-items:baseline;gap:4px 6px;margin-top:4px;min-width:0;flex-wrap:wrap}
.od-b b{font-size:20px;font-weight:800}
.od-b small{font-size:12px;color:var(--muted)}
.od-dots{display:flex;justify-content:center;gap:6px;padding:6px 0 0}
.od-dots i{width:6px;height:6px;border-radius:3px;background:var(--line)}
.od-dots i.on{background:var(--lime);width:14px}
.od-y{margin:8px 12px 0;padding-top:8px;border-top:1px solid var(--line)}
.od-y summary{font-size:13px;color:var(--ink);font-weight:700;cursor:pointer;list-style:none;min-height:36px;display:flex;align-items:center}
.od-y summary::-webkit-details-marker{display:none}
.od-y summary::after{content:' ▾';color:var(--muted);margin-left:4px}
.od-y[open] summary::after{content:' ▴'}
.od-yr{display:flex;align-items:flex-start;gap:8px;padding:9px 0;min-height:44px;color:var(--ink);text-decoration:none;border-bottom:1px solid var(--line)}
.od-yr:last-child{border-bottom:0}
.od-yk{flex:none;width:20px;text-align:center;padding-top:1px}
.od-yt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.od-yt b{font-size:13px;overflow-wrap:anywhere}
.od-yt small{font-size:12px;color:var(--muted);line-height:1.35}
.od-tag{align-self:flex-start;margin-top:3px;font-style:normal;font-size:11px;font-weight:700;padding:2px 8px;border-radius:9px;border:1px solid var(--line);color:var(--lime)}
.od-n{margin:6px 12px 0;font-size:11px;color:var(--muted)}
.od-why h2{color:var(--lime)}
.od-why .od-wy{margin:0 0 4px;font-size:13px;font-weight:700;color:var(--ink)}
.od-why .note{margin-top:4px}
@media(min-width:900px){.od-s{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible}.od-one .od-s{grid-template-columns:minmax(0,1fr)}.od-dots{display:none}}`;
document.head.appendChild(css);

/* индикатор карточек и стрелки клавиатуры */
document.addEventListener('scroll', e => { const s = e.target; if (!s.classList || !s.classList.contains('od-s')) return;
  const n = s.children.length, i = Math.round(s.scrollLeft / Math.max(1, s.scrollWidth - s.clientWidth) * (n - 1));
  s.parentNode.querySelectorAll('.od-dots i').forEach((d, j) => d.classList.toggle('on', j === i)); }, true);
document.addEventListener('keydown', e => { const s = document.activeElement; if (!s || !s.classList || !s.classList.contains('od-s')) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); s.scrollBy({left: (e.key === 'ArrowRight' ? 1 : -1) * s.clientWidth * 0.8, behavior: 'smooth'}); } });

/* ДОБАВЛЕНО 22.12.26 по просьбе Игоря: в карточке матча — почему он попал в «Открытие дня».
   Только показ: читает тот же зафиксированный файл дня, отбор и расчёты не меняются. */
function why(p){
  if (p.kind === 'ill_f' || p.kind === 'ill_b'){ const i = p.fav === 0 ? 0 : p.p.length - 1;
    return [`Рынок делает фаворитом команду, которая ниже соперника и по рейтингу за 10 сезонов, и по месту в таблице. Среди таких матчей дня здесь рынок увереннее всего: ${p.p[i]}% на фаворита.`]; }
  if (p.kind === 'top') return ['Обе команды — гранды или середняки, а явного фаворита у рынка нет (не больше 65%). Среди таких матчей дня этот самый ровный.'];
  if (p.kind === 'goals') return [`Больше всего ожидаемых голов среди матчей дня по калькулятору голов: ${Number(p.lt).toFixed(1)}. Вероятность «больше 2.5» по модели — ${p.o25}%.`];
  if (p.kind === 'eq'){ const a = p.p[0], b = p.p[p.p.length - 1], out = [`Шансы хозяев и гостей по оценке рынка ближе всего друг к другу среди матчей дня: ${a}% и ${b}%.`];
    // порог 20 п.п. действует с open-day v3.1; у дней, зафиксированных раньше, эту строку не пишем
    if (Math.abs(a - b) <= 21) out.push('Интригой считаем матч, где разница шансов хозяев и гостей не больше 20 процентных пунктов.');
    out.push(p.tier === 'reserve' ? 'В 10 главных лигах подходящего матча не было, поэтому он взят из остальных лиг.' : 'Сначала смотрим 10 главных лиг, потом остальные.');
    return out; }
  return [];
}
function whyHtml(p){
  const [ic, lb] = KINDS[p.kind];
  return `<section class="box od-why"><h2>${ic} <span>${lb}</span></h2><p class="od-wy"><span>Почему матч в «Открытии дня»</span></p>${why(p).map(t => `<p class="note"><span>${t}</span></p>`).join('')}
    <p class="note"><span>Отбор автоматический, по одному правилу каждый день, и фиксируется утром. Это статистика, а не рекомендация.</span></p></section>`;
}
const origM = viewMatch;
viewMatch = function(r){ origM(r);
  const K = OD_keys();
  load(K.today).then(T => {
    if (!T || location.hash !== '#/m/' + r._i) return;
    const p = T.picks.find(x => x.sp === r.sp && x.ts === r.ts && x.h === r.h); if (!p) return;
    const hero = document.querySelector('#app .match-hero'); if (!hero || document.querySelector('#app .od-why')) return;
    hero.insertAdjacentHTML('afterend', whyHtml(p));
  });
};

/* показываем только на «Сегодня» и не в режиме «Только аномалии» */
const orig = viewList;
viewList = function(){ orig();
  if (day !== 0 || onlyIll) return;
  const put = () => { if (day !== 0 || onlyIll || location.hash.length > 2) return; const m = document.querySelector('#app main'); if (!m) return;
    const old = m.querySelector('.od'); if (old) old.remove(); const h = window.openDayHtml(sport); if (h) m.insertAdjacentHTML('afterbegin', h); };
  const K = OD_keys(); Promise.all([load(K.today), load(K.yesterday)]).then(put);
};
})();
