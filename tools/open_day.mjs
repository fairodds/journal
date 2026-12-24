// «Открытие дня от ЧК» — фиксация ежедневной подборки. V3 (21.12.26, после аудита ChatGPT).
//
// Запуск из корня репозитория journal:
//   node tools/open_day.mjs                    — рабочий режим (GitHub Action). Пишет daily/<дата Израиля>.json + .sha256
//   node tools/open_day.mjs --force            — ручной запуск вне окна 04:00–11:59 по Израилю
//   node tools/open_day.mjs --demo --day D --now ISO [--mock]  — ДЕМО: пишет только в daily_demo/, файл помечен "mock"
//
// Формулы не копируются и не вырезаются из страницы: скрипт подключает тот же app/chk_core.js, что и приложение.
// Коды выхода: 0 — записано или уже было зафиксировано / не время; 1 — ошибка целостности; 2 — данные не готовы (повторить позже).
import fs from 'node:fs'; import vm from 'node:vm'; import crypto from 'node:crypto'; import path from 'node:path';

const argv = process.argv.slice(2), has = k => argv.includes(k), arg = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const TZ = 'Asia/Jerusalem', MIN_GAP = 30 * 60, ALGO = 'open-day v3.4', TOP_N = 10, WINDOW = [4, 11], EARLY = 7, FIRST_HOUR = 8, EQ_MAX = 20;   // v3.1 (22.12.26): порог интриги
const DEMO = has('--demo'), MOCK = has('--mock'), FORCE = has('--force');
if (MOCK && !DEMO){ console.error('--mock разрешён только вместе с --demo'); process.exit(1); }
if (DEMO && !arg('--day')){ console.error('--demo требует --day'); process.exit(1); }
const DIR = DEMO ? 'daily_demo' : 'daily';

// ---- календарь Израиля (общий модуль) ----
import {dayKey, hourIL} from './il_date.mjs';
import {makeFocus, focusOk} from './focus.mjs';   // «Фокус дня»

const now = arg('--now') ? Date.parse(arg('--now')) / 1000 : Date.now() / 1000;
if (!Number.isFinite(now)){ console.error('неверный --now'); process.exit(1); }
const day = arg('--day') || dayKey(now);
if (!/^\d{4}-\d{2}-\d{2}$/.test(day)){ console.error('неверная дата', day); process.exit(1); }
if (!DEMO && !FORCE){
  const h = hourIL(now);
  if (h < WINDOW[0] || h > WINDOW[1]){ console.log(`не время фиксации: ${h}:xx по Израилю (окно ${WINDOW[0]}:00–${WINDOW[1]}:59)`); process.exit(0); }
  if (day !== dayKey(now)){ console.error('в рабочем режиме фиксируется только сегодняшний день'); process.exit(1); }
}
const out = path.join(DIR, `${day}.json`), shaOut = path.join(DIR, `${day}.sha256`);
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');

// ---- повторный запуск: проверить целостность уже зафиксированного дня ----
function checkExisting(race = false){
  if (!fs.existsSync(out)) return false;
  const body = fs.readFileSync(out, 'utf8');
  let j; try { j = JSON.parse(body); } catch(e){ console.error('ОШИБКА: файл дня повреждён', out); process.exit(1); }
  if (j.day !== day || !Array.isArray(j.picks) || (!!j.mock !== MOCK)){ console.error('ОШИБКА: файл дня не прошёл проверку', out); process.exit(1); }
  const h = sha256(body);
  if (!fs.existsSync(shaOut)){ if (race){ console.log('уже зафиксировано другим запуском:', out, h.slice(0, 12)); return true; }
    fs.writeFileSync(shaOut, `${h}  ${day}.json  frozen_at=${j.frozen_at}\n`, {flag: 'wx'}); console.log('восстановлен .sha256 для', out); }
  else if (!fs.readFileSync(shaOut, 'utf8').startsWith(h + ' ')){ console.error('ОШИБКА: SHA-256 не совпадает с файлом дня', out); process.exit(1); }
  console.log('уже зафиксировано:', out, h.slice(0, 12)); return true;
}
if (checkExisting()) process.exit(0);

// ---- общие функции (тот же файл, что в приложении) ----
const ctx = {console, Math, String, Object, Array, Number, JSON, Set, CALC: null};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('names.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('app/chk_core.js', 'utf8') + '\n;globalThis.__f={goals,probs,round100,ILL,PRIO,RANK,CUP,calcFind,xg,cdf,pois};', ctx);
const F = ctx.__f;

// ---- данные: все три части калькулятора и строки базы на этот день обязательны ----
let CALC = {};
for (const i of [1, 2, 3]){
  let part; try { part = JSON.parse(fs.readFileSync(`calc/data${i}.json`, 'utf8')); } catch(e){ console.error(`данные калькулятора data${i} недоступны`); process.exit(2); }
  if (!part || !Object.keys(part).length){ console.error(`data${i} пустой`); process.exit(2); }
  Object.assign(CALC, part);
}
ctx.CALC = CALC; vm.runInContext('CALC = globalThis.CALC;', ctx);
let ALL; try { ALL = JSON.parse(fs.readFileSync('base/data/base.json', 'utf8')); } catch(e){ console.error('base.json недоступен'); process.exit(2); }
const RAWF = ALL.filter(r => r.sp === 'f');   // вся футбольная база — история команд для «Фокуса дня»
ALL = ALL.filter(r => r.sp === 'f' ? !!r.el : r.sp === 'b');
const seen = new Set(); ALL = ALL.filter(r => { const k = r.sp + r.ts + '|' + r.h; if (seen.has(k)) return false; seen.add(k); return true; });
ALL.forEach(r => { r._h = ctx.nameIn(r.h, 'ru', 't'); r._a = ctx.nameIn(r.a, 'ru', 't'); });
const ofDay = ALL.filter(r => dayKey(r.ts) === day);
if (!ofDay.length){ console.error('в базе нет матчей на', day, '— данные не готовы, повторить позже'); process.exit(2); }

// ---- отбор ----
// 24.12.26 (Игорь): фиксация с 04:00, чтобы утром рубрика уже была. Ночные матчи (НБА до 08:00) не берём: к утру они уже сыграны.
const pool = ofDay.filter(r => r.ts >= now + MIN_GAP && hourIL(r.ts) >= FIRST_HOUR && (MOCK || !F.goals(r)) && F.probs(r, false));
const topSet = new Set(F.PRIO.f.filter(c => !F.CUP.test(c)).slice(0, TOP_N));   // первые 10 НАЦИОНАЛЬНЫХ лиг списка приоритетов
const used = new Set(), picks = [];
const key = r => ({sp: r.sp, ts: r.ts, h: r.h, a: r.a, ch: r.ch});
function take(kind, list, score, data, tiered){
  const tiers = tiered ? [list.filter(r => topSet.has(r.ch)), list.filter(r => !topSet.has(r.ch))] : [list];
  for (const t of tiers){
    const c = t.filter(r => !used.has(r)).map(r => [r, score(r)]).filter(x => x[1] != null && Number.isFinite(x[1]))
      .sort((a, b) => a[1] - b[1] || F.RANK(a[0]) - F.RANK(b[0]) || a[0].ts - b[0].ts || (a[0].h < b[0].h ? -1 : 1))[0];
    if (c){ used.add(c[0]); picks.push({kind, ...key(c[0]), tier: tiered ? (topSet.has(c[0].ch) ? 'top10' : 'reserve') : undefined, ...data(c[0])}); return; }
  }
}
const pr = r => F.round100(F.probs(r, false));
const pFav = r => { const p = F.probs(r, false), f = F.ILL(r).fav; return f === 0 ? p[0] : p[p.length - 1]; };   // вероятность того фаворита, которого выбрал ILL
// 1) аномалия — первой и отдельно по видам спорта; сильнее та, где рынок увереннее в «слабом» фаворите (ILL не меняется)
take('ill_f', pool.filter(r => r.sp === 'f' && F.ILL(r)), r => -pFav(r), r => ({p: pr(r), fav: F.ILL(r).fav, type: F.ILL(r).kind}), true);
take('ill_b', pool.filter(r => r.sp === 'b' && F.ILL(r)), r => -pFav(r), r => ({p: pr(r), fav: F.ILL(r).fav, type: F.ILL(r).kind}), false);
// 2) матч дня — ИЗМЕНЕНО 23.12.26 (Игорь): не «две сильные команды», а матч с ясным перевесом.
// Фаворит рынка (по НЕокруглённой вероятности) не ниже TOP_MIN %, при этом он выше соперника и по рейтингу, и в таблице; берём самый высокий процент. Нет такого — рубрики в этот день нет.
const TOP_MIN = 65;
const edge = r => { if (F.CUP.test(r.ch) || [r.rh, r.ra, r.ph, r.pa].some(v => v == null)) return null;
  const p = F.probs(r, false), fav = p[0] >= p[2] ? 0 : 1, q = fav ? p[2] : p[0];
  return q >= TOP_MIN && (fav ? r.ra < r.rh && r.pa < r.ph : r.rh < r.ra && r.ph < r.pa) ? {fav, q} : null; };
take('top', pool.filter(r => r.sp === 'f'), r => { const e = edge(r); return e ? -e.q : null; }, r => ({p: pr(r), fav: edge(r).fav}), true);
// 3) голевой — наибольшие ожидаемые голы калькулятора (общая функция xg)
const X = r => { const m = F.calcFind(r); return m ? F.xg(m.L, m.H, m.A) : null; };
take('goals', pool.filter(r => r.sp === 'f'), r => { const x = X(r); return x ? -x.lt : null; },
  r => { const x = X(r); return {lh: +x.lh.toFixed(2), la: +x.la.toFixed(2), lt: +x.lt.toFixed(2), o25: Math.round((1 - F.cdf(x.lt, 2)) * 100)}; }, true);
// 4) интрига — минимальная разница П1−П2
// ИЗМЕНЕНО 22.12.26 (одобрено Игорем): только если разница не больше EQ_MAX п.п.; нет такого в главных лигах — из остальных; нигде нет — интриги в этот день нет
take('eq', pool.filter(r => r.sp === 'f' && !F.CUP.test(r.ch)), r => { const p = F.probs(r, false), d = Math.abs(p[0] - p[2]); return d <= EQ_MAX ? d : null; }, r => ({p: pr(r)}), true);

// 5) «Фокус дня» — отдельный список; на рубрики выше не влияет. Любая ошибка здесь не мешает зафиксировать остальное.
let focus = [];
try {
  const REC = JSON.parse(fs.readFileSync(new URL('./focus_recal.json', import.meta.url), 'utf8'));
  if (!focusOk(REC)) throw new Error('таблица калибровки не прошла проверку');
  focus = makeFocus({F, B: RAWF, REC}).select(pool.filter(r => r.sp === 'f'), now)
    .map(c => ({...key(c.r), ev: c.ev, mk: Math.round(c.p * 100), calc: Math.round(c.pc * 100), w: c.w, n: c.n}));
} catch(e){ focus = []; console.error('::warning::«Фокус дня» не посчитан:', e.message); }

// до 07:00 день без единой футбольной карточки не фиксируем: ждём следующего обновления базы
if (!DEMO && !FORCE && hourIL(now) < EARLY && !focus.length && !picks.some(p => p.sp === 'f')){ console.log('рано: футбольных карточек пока нет, повторить при следующем обновлении'); process.exit(0); }

const res = {day, tz: TZ, frozen_at: new Date(now * 1000).toISOString(), algo: ALGO, ...(MOCK ? {mock: true} : {}),
  base_rows: ALL.length, day_rows: ofDay.length, candidates: pool.length, picks, focus};
const body = JSON.stringify(res, null, 1) + '\n', h = sha256(body);

// ---- атомарная запись: временный файл → жёсткая ссылка (EEXIST, если кто-то успел раньше) ----
fs.mkdirSync(DIR, {recursive: true});
const tmp = path.join(DIR, `.${day}.${process.pid}.tmp`), tmpS = tmp + 's';
fs.writeFileSync(tmp, body); fs.writeFileSync(tmpS, `${h}  ${day}.json  frozen_at=${res.frozen_at}\n`);
const cleanup = () => { for (const f of [tmp, tmpS]) try { fs.unlinkSync(f); } catch(e){} };
let raced = false;
try {
  try { fs.linkSync(tmp, out); }
  catch(e){ if (e.code !== 'EEXIST') throw e; raced = true; }
  if (!raced){
    try { fs.linkSync(tmpS, shaOut); }
    catch(e){ if (e.code !== 'EEXIST' || !fs.readFileSync(shaOut, 'utf8').startsWith(h + ' ')) throw e; }
  }
} finally { cleanup(); }
if (raced){ console.log('параллельный запуск уже зафиксировал день'); checkExisting(true); process.exit(0); }
console.log('записано', out, 'sha256', h.slice(0, 12), '|', picks.map(p => p.kind + ':' + p.h + '—' + p.a).join(' | ') || 'карточек нет', '| фокус:', focus.map(f => `${f.h}—${f.a} ${f.ev} ${f.mk}%`).join(' | ') || 'нет');
