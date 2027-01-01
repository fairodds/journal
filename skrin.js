/* ===== «Скрин пробивки» (01.01.27, Игорь) =====
   Кнопка под таблицей. Берёт матчи, которые сейчас стоят под фильтром, и рисует одну картинку:
   матч, фильтр, последние матчи, внизу — сколько зашло и флет по каждому рынку.
   Только читает таблицу: фильтры, расчёты, «Решение» и другие вкладки не меняет. */
(function(){
const VW = ['fea', 'fall', 'bsk'], MAXR = 10;
// слова картинки и окна: ru, uk, en, es, pt, de, fr, it, pl, tr
const LL = ['ru', 'uk', 'en', 'es', 'pt', 'de', 'fr', 'it', 'pl', 'tr'];
const W = {
  btn: ['Скрин пробивки','Скрин пробивки','Share screenshot','Captura para compartir','Captura para partilhar','Screenshot teilen','Partager la capture','Condividi screenshot','Zrzut do wysłania','Ekran görüntüsü paylaş'],
  pick: ['Для какого матча скрин?','Для якого матчу скрин?','Which match is it for?','¿Para qué partido?','Para qual jogo?','Für welches Spiel?','Pour quel match ?','Per quale partita?','Dla którego meczu?','Hangi maç için?'],
  none: ['Без матча, только фильтр','Без матчу, лише фільтр','No match, filter only','Sin partido, solo el filtro','Sem jogo, só o filtro','Ohne Spiel, nur Filter','Sans match, filtre seul','Senza partita, solo filtro','Bez meczu, tylko filtr','Maç yok, yalnızca filtre'],
  share: ['Отправить','Надіслати','Share','Enviar','Enviar','Senden','Envoyer','Invia','Wyślij','Gönder'],
  save: ['Сохранить','Зберегти','Save','Guardar','Guardar','Speichern','Enregistrer','Salva','Zapisz','Kaydet'],
  other: ['Другой матч','Інший матч','Another match','Otro partido','Outro jogo','Anderes Spiel','Autre match','Altra partita','Inny mecz','Başka maç'],
  close: ['Закрыть','Закрити','Close','Cerrar','Fechar','Schließen','Fermer','Chiudi','Zamknij','Kapat'],
  filter: ['Фильтр','Фільтр','Filter','Filtro','Filtro','Filter','Filtre','Filtro','Filtr','Filtre'],
  found: ['Матчей','Матчів','Matches','Partidos','Jogos','Spiele','Matchs','Partite','Meczów','Maç'],
  last: ['показаны последние','показано останні','showing the last','se muestran los últimos','mostrados os últimos','gezeigt: die letzten','affichés : les derniers','mostrate le ultime','pokazano ostatnie','gösterilen son'],
  now: ['Кф сейчас','Кф зараз','Odds now','Cuota actual','Odd atual','Quote jetzt','Cote actuelle','Quota attuale','Kurs teraz','Şimdiki oran'],
  won: ['Зашло','Зайшло','Won','Aciertos','Certos','Gewonnen','Gagnés','Vinte','Trafione','Tutan'],
  flat: ['Флет','Флет','Flat','Flat','Flat','Flat','Flat','Flat','Flat','Flat'],
  margin: ['маржа','маржа','margin','margen','margem','Marge','marge','margine','marża','marj'],
  search: ['поиск','пошук','search','búsqueda','pesquisa','Suche','recherche','ricerca','szukaj','arama'],
  pop: ['Сначала поставьте фильтр','Спершу поставте фільтр','Set a filter first','Primero pon un filtro','Defina um filtro primeiro','Zuerst Filter setzen','Mettez d’abord un filtre','Imposta prima un filtro','Najpierw ustaw filtr','Önce filtre ayarlayın'],
  empty: ['Под этим фильтром нет сыгранных матчей','Під цим фільтром немає зіграних матчів','No played matches under this filter','No hay partidos jugados con este filtro','Sem jogos disputados com este filtro','Keine gespielten Spiele unter diesem Filter','Aucun match joué avec ce filtre','Nessuna partita giocata con questo filtro','Brak rozegranych meczów dla tego filtra','Bu filtrede oynanmış maç yok']
};
const T = k => W[k][Math.max(0, LL.indexOf(LANG))];
const colL = k => { const c = COLS.find(x => x.k === k); return c ? tx(c.l) : k; };
const MF = ['p1','x','p2','tm','tb','tm3','tb3','oz','ozn'], MB = ['p1','p2','bfl','bf1','bf2','btl','btb','btm'];
const LINE = ['bfl', 'btl'];
// колонки-признаки: маржа видна всегда, остальные — когда по ним стоит фильтр (чем пробивали, то и видно)
const EXTRA = ['kc', 'kr', 'kp', 'p1o', 'xo', 'p2o', 'scl', 'bfl2'], INFO = [...EXTRA, 'mg', 'mgb'];
const HK = {p1o: 'p1', xo: 'x', p2o: 'p2'};
const stackOf = (k, r) => k === 'kc' ? [LET(r.ch_), LET(r.ca)] : k === 'kr' ? [R1(r.rh), R1(r.ra)] : k === 'kp' ? [r.ph == null ? '—' : r.ph, r.pa == null ? '—' : r.pa] : null;
const info = (k, r) => { if (k === 'scl'){ const v = SHIFT(r); return v == null ? '' : v === 0 ? '0' : (v > 0 ? 'х' : 'г') + Math.abs(v); }
  if (k === 'mg' || k === 'mgb') return r.mg == null ? '' : Number(r.mg).toFixed(2);
  if (k === 'bfl2') return r.bfl2 == null ? '' : (r.bfl2 > 0 ? '+' : '') + r.bfl2;
  return r[k] == null ? '' : Number(r[k]).toFixed(2); };
// короткие подписи «обе забьют», чтобы влезли в узкую колонку
const SH = k => k === 'oz' ? (LANG === 'ru' || LANG === 'uk' ? 'ОЗ+' : 'GG') : k === 'ozn' ? (LANG === 'ru' || LANG === 'uk' ? 'ОЗ−' : 'NG') : colL(k);
// рынок: 1 — зашёл, 0 — нет, .5 — возврат, null — кф нет
function res(k, r){
  if (LINE.includes(k) || r[k] == null) return null;
  const g = goals(r); if (!g) return null;
  if (HIT[k](g, r)) return 1;
  const s = g[0] + g[1];
  if ((k === 'tm3' || k === 'tb3') && s === 3) return .5;
  if ((k === 'btb' || k === 'btm') && s === r.btl) return .5;
  if ((k === 'bf1' || k === 'bf2') && g[0] + r.bfl === g[1]) return .5;
  return 0;
}
// те же строки, что в таблице: вкладка + фильтры + поиск + день
function rowsNow(){
  let rows = DATA.filter(VIEWS.find(v => v[0] === view)[2]);
  for (const k in filters){ const c = COLS.find(x => x.k === k); rows = rows.filter(r => match(c, r, filters[k])); }
  if (Q) rows = rows.filter(r => [r.h, r.a, r.ch, r.dt, r.sc, r.dn].join(' ').toLowerCase().includes(Q));
  if (DQ !== 'all') rows = rows.filter(r => { const d = dayDiff(r.dt); return DQ === 't' ? d <= 0 : DQ === 'm' ? d === 1 : DQ === 'y' ? d === -1 : (d <= 0 && d >= -6); });
  return rows;
}
const on = () => VW.includes(view) && (Object.keys(filters).length > 0 || !!Q);
function filterText(rows){
  const out = COLS.filter(c => filters[c.k]).map(c => {
    let v = DV(filters[c.k]);
    if (c.k === 'ch'){ const ex = filters.ch[0] === '=' && rows[0]; return ex ? rows[0].ch : v.charAt(0).toUpperCase() + v.slice(1); }
    if (c.k === 'kc') v = v.toUpperCase();
    return tx(c.l) + ' ' + v;
  });
  if (Q) out.push(T('search') + ' «' + Q + '»');
  return out.join(' · ');
}
/* ---------- картинка ---------- */
const C = {bg:'#0d1512', box:'#18241f', now:'#1e2d26', line:'#26362e', ink:'#eef4ef', mut:'#9db0a3', acc:'#a5dd55', hit:'#2f9e4f', gold:'#ffd35c', plus:'#62d27f', minus:'#ff8a80'};
const num = (k, v) => v == null ? '' : k === 'bfl' ? (v > 0 ? '+' : '') + v : k === 'btl' ? String(v) : Number(v).toFixed(2);
function draw(t){
  const all = rowsNow(), bsk = view === 'bsk', M = [...EXTRA.filter(k => filters[k]), ...(bsk ? MB : MF), bsk ? 'mgb' : 'mg'];
  const pl = all.filter(r => goals(r) && (!t || r.ts < t.ts)).sort((a, b) => b.ts - a.ts);
  const sh = pl.slice(0, MAXR), PX = 10, cw = 34, cols = M.length, WW = 500 + Math.max(0, cols - 9) * cw, S = 1080 / 500, xm = WW - PX - cols * cw;
  const cv = document.createElement('canvas'), x = cv.getContext('2d');
  const F = (s, b) => `${b || 400} ${s}px Inter, system-ui, -apple-system, Roboto, "Segoe UI", sans-serif`;
  const fit = (s, w) => { s = String(s); if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s.trimEnd() + '…'; };
  const wrap = (s, w) => { const L = []; let c = ''; for (const p of s.split(' ')){ const n = c ? c + ' ' + p : p; if (c && x.measureText(n).width > w){ L.push(c); c = p; } else c = n; } if (c) L.push(c); return L; };
  // размеры считаем до рисования
  x.font = F(23, 700);
  const title = t ? t.h + ' — ' + t.a : '', TL = title ? wrap(title, WW - 2 * PX) : [];
  x.font = F(14.5);
  const ft = filterText(all), FL = wrap(ft, WW - 2 * PX - 20 - 70);
  const y0 = 44, yT = y0 + TL.length * 28, ySub = t ? yT + 18 : yT - 6, yF = ySub + 12, hF = 16 + (FL.length + 1) * 21;
  const yH = yF + hF + 12, hH = 22, hN = t ? 30 : 0, hR = 42, hS = 48, H = yH + hH + hN + sh.length * hR + hS + 12;
  cv.width = Math.round(WW * S); cv.height = Math.round(H * S); x.scale(S, S); x.textBaseline = 'middle';
  const tt = (s, px, py, f, c, al) => { x.font = f; x.fillStyle = c; x.textAlign = al || 'left'; x.fillText(s, px, py); };
  x.fillStyle = C.bg; x.fillRect(0, 0, WW, H);
  tt('ЧК · fairkoef.com', PX, 20, F(15, 700), C.acc);
  const nd = new Date(), d2 = v => String(v).padStart(2, '0');
  tt(t ? t.dt : `${d2(nd.getDate())}.${d2(nd.getMonth() + 1)}.${String(nd.getFullYear()).slice(2)}`, WW - PX, 20, F(13.5), C.mut, 'right');
  TL.forEach((s, i) => tt(s, PX, y0 + 10 + i * 28, F(23, 700), C.ink));
  if (t){ x.font = F(13.5); const cat = LET(t.ch_) !== '?' && LET(t.ca) !== '?' ? ' · ' + tx(t.ch_) + ' / ' + tx(t.ca) : '';
    tt(fit(t.ch + cat + (t.mg != null ? ' · ' + T('margin') + ' ' + Number(t.mg).toFixed(2) : ''), WW - 2 * PX), PX, yT + 6, F(13.5), C.mut); }
  x.fillStyle = C.box; x.beginPath(); if (x.roundRect) x.roundRect(PX, yF, WW - 2 * PX, hF, 8); else x.rect(PX, yF, WW - 2 * PX, hF); x.fill();
  const lb = T('filter') + ': '; tt(lb, PX + 10, yF + 18, F(14.5, 700), C.acc); const lw = x.measureText(lb).width;
  FL.forEach((s, i) => tt(s, PX + 10 + (i ? 0 : lw), yF + 18 + i * 21, F(14.5), C.ink));
  const fy = yF + 18 + FL.length * 21, mt = T('found') + ': ' + pl.length; tt(mt, PX + 10, fy, F(14.5, 700), C.acc);
  const mw = x.measureText(mt).width; if (pl.length > sh.length) tt(' · ' + T('last') + ' ' + sh.length, PX + 10 + mw, fy, F(13), C.mut);
  const cx = i => xm + i * cw + cw / 2;
  M.forEach((k, i) => tt(fit(SH(k), cw + 1), cx(i), yH + hH / 2, F(9.6, 600), filters[k] ? C.acc : C.mut, 'center'));
  const cell = (k, r, i, yy, h, col, b) => { const s2 = stackOf(k, r);
    if (s2) s2.forEach((v, j) => tt(v, cx(i), yy + h / 2 + (j ? 1 : -1) * (h > 34 ? 8 : 7), F(h > 34 ? 12 : 11, b), col, 'center'));
    else tt(INFO.includes(k) ? info(k, r) : num(k, r[k]), cx(i), yy + h / 2, F(12.4, b), col, 'center'); };
  let y = yH + hH;
  if (t){ x.fillStyle = C.now; x.fillRect(PX, y, WW - 2 * PX, hN); tt(T('now'), PX + 6, y + hN / 2, F(13.5, 700), C.gold); M.forEach((k, i) => cell(k, t, i, y, hN, C.gold, 700)); y += hN; }
  for (const r of sh){
    const g = goals(r), sc = g[0] + ':' + g[1]; x.font = F(12.5, 700); const sw = Math.max(26, x.measureText(sc).width + 6), nx = PX + 35;
    tt(String(r.dt).slice(0, 5), PX, y + hR / 2, F(11), C.mut);
    x.font = F(12.5); tt(fit(r.h, xm - sw - nx - 2), nx, y + 13, F(12.5), C.ink); x.font = F(12.5); tt(fit(r.a, xm - sw - nx - 2), nx, y + 29, F(12.5), C.ink);
    tt(sc, xm - 4, y + hR / 2, F(12.5, 700), C.ink, 'right');
    M.forEach((k, i) => { const w = !INFO.includes(k) || HK[k] ? res(HK[k] || k, r) === 1 && r[k] != null : false; if (w){ x.fillStyle = C.hit; x.fillRect(xm + i * cw, y, cw, hR); }
      cell(k, r, i, y, hR, w ? '#fff' : filters[k] && INFO.includes(k) ? C.acc : LINE.includes(k) || INFO.includes(k) ? C.mut : C.ink, w ? 700 : 400); });
    y += hR; x.fillStyle = C.line; x.fillRect(PX, y - .5, WW - 2 * PX, 1);
  }
  x.fillStyle = C.box; x.fillRect(PX, y, WW - 2 * PX, hS); tt(T('won'), PX + 6, y + 16, F(12.5), C.ink); tt(T('flat'), PX + 6, y + 33, F(12.5), C.ink);
  // есть матч — флет по его кф; нет матча — по кф каждого сыгранного
  M.forEach((k, i) => { if (LINE.includes(k) || INFO.includes(k)) return; let n = 0, w = 0, f = 0; for (const r of pl){ const o = res(k, r); if (o == null) continue; n++; const kf = t ? t[k] : r[k]; if (o === 1){ w++; f += (kf || 0) - 1; } else if (o === 0) f--; }
    if (!n) return; tt(w + '/' + n, cx(i), y + 16, F(({3: 12, 4: 11.5, 5: 10.4, 6: 9, 7: 7.8})[String(w + '/' + n).length] || 7, 700), C.ink, 'center');
    if (!t || t[k] != null){ const v = Math.round(f * 10) / 10; tt((v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1), cx(i), y + 33, F(11, 700), v > 0 ? C.plus : v < 0 ? C.minus : C.mut, 'center'); } });
  return cv;
}
/* ---------- окно ---------- */
const st = document.createElement('style');
st.textContent = `#skb{display:flex;align-items:center;justify-content:center;gap:8px;width:min(100% - 32px,420px);margin:12px auto;min-height:48px;border:0;border-radius:12px;background:#a5dd55;color:#0d1512;font:700 16px/1.2 inherit;font-family:inherit;cursor:pointer}#skb[hidden]{display:none}
#skd{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;gap:10px;overscroll-behavior:contain}
#skd .im{flex:0 1 auto;min-height:0;overflow:auto;border-radius:12px;max-width:min(100%,560px)}#skd img{display:block;width:100%;height:auto;border-radius:12px}
#skd .bt{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:min(100%,560px);flex:none}#skd .bt button,#skd .ls button{min-height:46px;border:1px solid #3a4d43;border-radius:12px;background:#18241f;color:#eef4ef;font:600 15px/1.25 inherit;font-family:inherit;padding:8px 16px;cursor:pointer}#skd .bt button.m{background:#a5dd55;border-color:#a5dd55;color:#0d1512;flex:1 1 100%;font-weight:700;font-size:16px}#skd .bt button:not(.m){flex:1 1 0}
#skd .ls{display:flex;flex-direction:column;gap:8px;width:min(100%,460px);max-height:78vh;overflow:auto;background:#0d1512;border-radius:16px;padding:16px}#skd .ls b{color:#eef4ef;font-size:18px;margin-bottom:4px}#skd .ls button{text-align:left;flex:none}#skd .ls small{display:block;color:#9db0a3;font-weight:400;font-size:13px;margin-top:2px}#skd .no{color:#eef4ef;font-size:16px;text-align:center;padding:20px}`;
document.head.appendChild(st);
const mk = (t, cl, s, f) => { const b = document.createElement(t); if (cl) b.className = cl; if (s) b.textContent = s; if (f) b.onclick = f; return b; };
let D = null, LAST = null;
const shut = () => { if (D){ D.remove(); D = null; document.body.style.overflow = ''; } };
function open_(){ shut(); D = mk('div'); D.id = 'skd'; D.setAttribute('role', 'dialog'); D.setAttribute('aria-modal', 'true'); D.onclick = e => { if (e.target === D) shut(); }; document.body.appendChild(D); document.body.style.overflow = 'hidden'; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
const pend = () => rowsNow().filter(r => !goals(r)).sort((a, b) => a.ts - b.ts);
function choose(){
  open_(); const l = mk('div', 'ls'); l.append(mk('b', '', T('pick')));
  for (const r of pend()){ const b = mk('button', '', r.h + ' — ' + r.a, () => show(r)); b.append(mk('small', '', r.dt + ' · ' + r.ch)); l.append(b); }
  l.append(mk('button', '', T('none'), () => show(null)), mk('button', '', T('close'), shut)); D.append(l);
}
function show(t){
  if (!rowsNow().some(r => goals(r) && (!t || r.ts < t.ts))){ open_(); const l = mk('div', 'ls'); l.append(mk('div', 'no', T('empty')), mk('button', '', T('close'), shut)); D.append(l); return; }
  const cv = draw(t); open_();
  cv.toBlob(bl => {
    if (!D || !bl) return;
    const name = 'chk-probivka.png', file = new File([bl], name, {type: 'image/png'}), url = URL.createObjectURL(bl);
    const im = mk('div', 'im'), g = new Image(); g.src = url; g.alt = T('btn'); im.append(g);
    const bt = mk('div', 'bt'), can = !!(navigator.canShare && navigator.canShare({files: [file]}));
    const save = () => { const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); };
    if (window.SKR_DEMO) bt.append(mk('button', 'm', T('share'), () => window.SKR_DEMO(bt)));
    else if (can) bt.append(mk('button', 'm', T('share'), () => navigator.share({files: [file]}).catch(() => {})));
    if (!window.SKR_DEMO) bt.append(mk('button', can ? '' : 'm', T('save'), save));
    if (pend().length > 1) bt.append(mk('button', '', T('other'), choose));
    bt.append(mk('button', '', T('close'), shut)); D.append(im, bt);
  }, 'image/png');
}
/* ---------- кнопка ---------- */
// матч выбрали через К, а потом добавили маржу, под которую он сам не попал (6.96 при фильтре «7») — скрин всё равно для него
const near = r => r.sp === (view === 'bsk' ? 'b' : 'f') && Object.keys(filters).every(k => k === 'mg' || k === 'mgb' || match(COLS.find(c => c.k === k), r, filters[k]));
const B = mk('button'); B.type = 'button'; B.id = 'skb'; B.hidden = true;
B.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.6"/></svg><span></span>';
document.getElementById('clrk').parentElement.insertAdjacentElement('beforebegin', B);
B.onclick = () => { const p = pend(); if (LAST && !goals(LAST) && (p.includes(LAST) || near(LAST))) show(LAST); else if (p.length > 1) choose(); else show(p[0] || null); };
// нажали К или М у матча — скрин сразу для него
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button.km[data-i]'); if (b) LAST = DATA[+b.dataset.i] || null; else if (e.target.closest && e.target.closest('#clr,#clrk')) LAST = null; }, true);
const sync = () => { B.hidden = !on(); const s = B.querySelector('span'), t = T('btn'); if (s.textContent !== t) s.textContent = t; };
const _r = render; render = function(){ const v = _r.apply(this, arguments); sync(); return v; };
sync();
})();
