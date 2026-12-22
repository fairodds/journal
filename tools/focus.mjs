// «Фокус дня» — отбор до трёх футбольных матчей. ДОБАВЛЕНО 22.12.26. Алгоритм «Три матча дня — ЧК» v1.0, пороги не менялись.
// Матч проходит, если рынок (после калибровки) даёт событию 62–85%, калькулятор голов отличается не больше чем на 5 п.п.,
// а в последних матчах этих команд в базе событие было не реже, чем (рынок − 10 п.п.); таких матчей не меньше 6.
// На матч — одно событие, из одной лиги — один матч. Калибровка: tools/focus_recal.json (изотоническая, 2018–2021).
export function makeFocus({F, B, REC}){
  const {goals, calcFind, xg, pois, cdf} = F, H = s => String(s || '').match(/(\d+)\s*[-:]\s*(\d+)/), num = (a, b) => +a + +b;
  function fit(r){   // рынок → ожидаемые голы: ближайшая точка по П1, П2 и ТБ 2.5 без маржи
    if (![r.p1, r.x, r.p2, r.tb, r.tm].every(v => +v > 1)) return null;
    const s = 1 / r.p1 + 1 / r.x + 1 / r.p2, q1 = 1 / r.p1 / s, q2 = 1 / r.p2 / s, o = (1 / r.tb) / (1 / r.tb + 1 / r.tm);
    const f = (a, b) => { let P1 = 0, PX = 0, U = 0; const A = [], C = []; for (let i = 0; i < 12; i++){ A.push(pois(a, i)); C.push(pois(b, i)); }
      for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++){ const p = A[i] * C[j]; if (i > j) P1 += p; else if (i === j) PX += p; if (i + j <= 2) U += p; }
      return (P1 - q1) ** 2 + (1 - P1 - PX - q2) ** 2 + (1 - U - o) ** 2; };
    let best = [1, 1, 9]; for (let a = 0.05; a <= 4; a += 0.1) for (let b = 0.05; b <= 4; b += 0.1){ const e = f(a, b); if (e < best[2]) best = [a, b, e]; }
    const [a0, b0] = best; for (let a = Math.max(0.05, a0 - 0.1); a <= a0 + 0.1; a += 0.01) for (let b = Math.max(0.05, b0 - 0.1); b <= b0 + 0.1; b += 0.01){ const e = f(a, b); if (e < best[2]) best = [a, b, e]; }
    return {lh: best[0], la: best[1], o};
  }
  // ТБ/ТМ 2.5 (7 и 8) таблицы не имеют намеренно: это вероятность прямо из котировок без маржи, а не из модели (см. direct в focus_recal.json)
  const recal = (k, p) => { const x = REC.x, t = REC.t[k]; if (!t) return p; if (p <= x[0]) return t[0]; if (p >= x[x.length - 1]) return t[t.length - 1];
    const i = Math.floor((p - x[0]) / (x[1] - x[0])), w = (p - x[i]) / (x[1] - x[i]); return t[i] + (t[i + 1] - t[i]) * w; };
  // один матч в базе может быть записан дважды (разные линии) — в истории считаем его один раз; первой берём строку, которую показывает приложение (el)
  const uniq = new Map(); B.forEach(r => { if (!goals(r)) return; const k = r.ts + '|' + r.h, u = uniq.get(k); if (!u || (!u.el && r.el) || (!!u.el === !!r.el && !H(u.h1) && H(r.h1))) uniq.set(k, r); });
  const done = [...uniq.values()], sh = {};   // доля голов 1-го тайма по лиге (от 78 голов), иначе 0.44
  done.forEach(r => { const g = goals(r), h = H(r.h1); if (!h) return; const a = sh[r.ch] || (sh[r.ch] = [0, 0]); a[0] += g[0] + g[1]; a[1] += num(h[1], h[2]); });
  const share = ch => sh[ch] && sh[ch][0] >= 30 * 2.6 ? sh[ch][1] / sh[ch][0] : 0.44;
  const tot = m => { const g = goals(m); return g[0] + g[1]; };
  // код события, таблица калибровки, рынок, калькулятор, чьи матчи, что было
  const EV = [
    ['o15', 6, (h, a) => 1 - cdf(h + a, 1), X => 1 - cdf(X.lt, 1), 'HA', m => tot(m) > 1],
    ['o25', 7, (h, a, s, o) => o, X => 1 - cdf(X.lt, 2), 'HA', m => tot(m) > 2],
    ['u25', 8, (h, a, s, o) => 1 - o, X => cdf(X.lt, 2), 'HA', m => tot(m) < 3],
    ['u35', 9, (h, a) => cdf(h + a, 3), X => cdf(X.lt, 3), 'HA', m => tot(m) < 4],
    ['h1', 10, (h, a, s) => 1 - pois((h + a) * s, 0), X => 1 - pois(X.l1, 0), 'HA', m => { const h = H(m.h1); return h ? num(h[1], h[2]) > 0 : null; }],
    ['hg', 0, h => 1 - pois(h, 0), X => 1 - pois(X.lh, 0), 'H', (m, own) => own > 0],
    ['ag', 1, (h, a) => 1 - pois(a, 0), X => 1 - pois(X.la, 0), 'A', (m, own) => own > 0],
    ['hg2', 2, h => 1 - cdf(h, 1), X => 1 - cdf(X.lh, 1), 'H', (m, own) => own > 1],
    ['ag2', 3, (h, a) => 1 - cdf(a, 1), X => 1 - cdf(X.la, 1), 'A', (m, own) => own > 1]];
  const last = (t, ts) => done.filter(r => r.ts < ts && (r.h === t || r.a === t)).sort((x, y) => x.ts - y.ts).slice(-10);
  function select(list, now){
    const out = [], seen = new Set();
    for (const r of list){
      if (r.sp !== 'f' || r.ts <= now || goals(r) || /товарищ|friendly/i.test(r.ch)) continue;
      const k = r.ts + '|' + r.h; if (seen.has(k)) continue; seen.add(k);
      const f = fit(r); if (!f || f.lh + f.la < 0.5) continue;
      const m = calcFind(r); if (!m) continue; const X = xg(m.L, m.H, m.A); if (!X) continue;
      const s = share(r.ch), L = {H: last(r.h, r.ts), A: last(r.a, r.ts)}; let best = null;
      for (const [ev, tk, pf, cf, who, ok] of EV){
        const raw = pf(f.lh, f.la, s, f.o), p = recal(tk, raw); if (p < 0.62 || p > 0.85) continue;
        const pc = cf(X); if (Math.abs(pc - p) > 0.05) continue;
        let n = 0, w = 0; for (const c of who){ const t = c === 'H' ? r.h : r.a; for (const q of L[c]){ const g = goals(q), v = ok(q, q.h === t ? g[0] : g[1]); if (v == null) continue; n++; if (v) w++; } /* счёта 1-го тайма нет — матч не учитываем */  }
        if (n < 6 || w / n < p - 0.10) continue;
        const score = p - Math.abs(pc - p); if (!best || score > best.score) best = {ev, p, raw, pc, w, n, score};
      }
      if (best) out.push({r, ...best});
    }
    out.sort((a, b) => b.score - a.score);
    const pick = [], lg = new Set(); for (const c of out){ if (pick.length >= 3) break; if (lg.has(c.r.ch)) continue; pick.push(c); lg.add(c.r.ch); }
    return pick;
  }
  return {select};
}
export const focusOk = REC => !!REC && Array.isArray(REC.x) && REC.x.length > 10 && [0, 1, 2, 3, 6, 9, 10].every(k => Array.isArray((REC.t || {})[k]) && REC.t[k].length === REC.x.length && REC.t[k].every((v, i, a) => v > 0 && v < 1 && (!i || v >= a[i - 1])));
