/* Автообновление приложения (ДОБАВЛЕНО 22.12.26 по просьбе Игоря).
   Полный запуск всегда берёт свежие файлы — за это отвечает sw.js. Этот файл нужен для второго случая:
   приложение не закрывали, а просто вернулись в него. Тогда проверяем, вышла ли новая версия
   приложения или базы, и если да — один раз перезагружаемся.
   Перезагрузка только на экране «Матчи»: открытую карточку, калькулятор и меню не прерываем —
   обновим, когда человек вернётся к списку. Без сети ничего не делаем. Расчёты не трогает. */
(function(){
const CODE = ['./', 'chk_core.js', 'i18n.js', 'open_day.js', 'update.js', '/names.js'], BASE = '../base/data/base.json';
const GAP = 60000;                       // проверяем и перезагружаемся не чаще раза в минуту
let code0 = null, stamp0 = null, day0 = new Date().toDateString(), last = Date.now(), busy = false, need = false;
const stamp = () => fetch('./', {method: 'HEAD', cache: 'no-store'}).then(r => r.ok ? (r.headers.get('etag') || r.headers.get('last-modified') || '') : Promise.reject(r.status));
const text = u => fetch(u, {cache: 'no-cache'}).then(r => r.ok ? r.text() : Promise.reject(r.status));
const codeSig = () => Promise.all(CODE.map(text)).then(a => a.map(SIG).join('|'));
const idle = () => ['', '#/', '#/list'].includes(location.hash) && !onlyIll && !document.querySelector('.msheet.on');
function apply(){
  if (!need || !idle() || document.visibilityState !== 'visible') return;
  try { const t = +sessionStorage.getItem('test_chk_upd') || 0; if (Date.now() - t < GAP) return; sessionStorage.setItem('test_chk_upd', Date.now()); } catch(e){}
  need = false; location.reload();
}
async function check(){
  if (need){ apply(); return; }
  if (busy || !code0 || Date.now() - last < GAP) return;
  busy = true; last = Date.now();
  try {
    if (new Date().toDateString() !== day0) need = true;      // наступил новый день — «Сегодня» уже другое
    else {
      const s = await stamp();
      if (!s || s !== stamp0){
        const [c, b] = await Promise.all([codeSig(), text(BASE).then(SIG)]);
        if (c !== code0 || (window.BASE_SIG && b !== window.BASE_SIG)) need = true; else stamp0 = s;
      }
    }
  } catch(e){}                                                 // нет сети — попробуем при следующем входе
  busy = false; apply();
}
const start = () => setTimeout(() => stamp().then(s => codeSig().then(c => { stamp0 = s; code0 = c; })).catch(() => {}), 1500);
if (document.readyState === 'complete') start(); else addEventListener('load', start);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
addEventListener('pageshow', e => { if (e.persisted) check(); });
addEventListener('hashchange', () => setTimeout(apply, 0));
})();
