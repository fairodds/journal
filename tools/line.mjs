// tools/line.mjs — «Похожие движения»: помнит последние кф ДО начала матча. Бота не трогает: читает base/data/base.json, пишет base/data/line.json.
// Пока матч не начался, запись обновляется. Начался — больше не меняется. Если на сайте стоят те же кф, лишнюю запись убираем.
import fs from 'node:fs';
export const key = r => [r.sp, r.ts, r.h, r.a].join('|');
const PF = ['p1', 'x', 'p2', 'tb', 'tm', 'oz', 'ozn'], PB = ['p1', 'p2', 'btl', 'btb', 'btm', 'bfl', 'bf1', 'bf2'];
const num = v => v == null || v === '' ? null : +v, fair = o => { const s = o.reduce((q, v) => q + 1 / v, 0); return o.map(v => 1 / v / s); };
export function flip(a, b){   // линия перевернулась за один сбор: 'swap' — уверенно, 'check' — под вопросом
  const x = fair(a), y = fair(b), n = x.length - 1; if ((x[0] - x[n]) * (y[0] - y[n]) >= 0) return '';
  const d = x.reduce((q, v, i) => q + Math.abs(v - y[i]), 0), m = x.reduce((q, v, i) => q + Math.abs(x[n - i] - y[i]), 0);
  return d >= .4 && m <= .35 * d ? 'swap' : d >= .15 && m <= .02 ? 'check' : '';
}
export function update(base, old, now){
  const out = {};
  for (const r of base){
    if (!(r.sp === 'b' || (r.sp === 'f' && r.el))) continue;
    const H = r.sp === 'f' ? 3 : 2, k = key(r), v = (H === 3 ? PF : PB).map(q => num(r[q])), o = (H === 3 ? ['p1o', 'xo', 'p2o'] : ['p1o', 'p2o']).map(q => num(r[q])), p = old[k];
    if (![...o, ...v.slice(0, H)].every(q => q > 1)){ if (p) out[k] = p; continue; }
    if (now <= r.ts){   // ещё не начался
      const f = p && p.f === 'swap' ? 'swap' : flip(p ? p.v.slice(0, H) : o, v.slice(0, H)) || (p && p.f) || '';
      out[k] = f ? {v, f} : {v};
    } else if (p && (p.f || JSON.stringify(p.v) !== JSON.stringify(v))) out[k] = p;
  }
  return out;
}
if (process.argv[1] && process.argv[1].endsWith('line.mjs')){
  const B = 'base/data/base.json', L = 'base/data/line.json', now = +process.argv[2] || Math.floor(Date.now() / 1000);
  const base = JSON.parse(fs.readFileSync(B, 'utf8')); if (!Array.isArray(base) || base.length < 500) throw new Error('base.json пустой или повреждён');
  const old = fs.existsSync(L) ? JSON.parse(fs.readFileSync(L, 'utf8')) : {}, next = update(base, old, now);
  fs.writeFileSync(L, '{\n' + Object.entries(next).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}\n');
  console.log('записей', Object.keys(next).length);
}
