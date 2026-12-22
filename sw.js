/* ЧК: сервис-воркер приложения (07.12.26). Всегда берёт свежие данные из сети; без сети показывает последнюю сохранённую страницу. */
const CACHE = 'chk-v1';
// ИЗМЕНЕНО 22.12.26 (Игорь): страницы и скрипты всегда сверяем с сервером — новая версия видна сразу при входе,
// без ожидания, пока истечёт кэш браузера (10 минут). Если файл не менялся, он не скачивается повторно. Картинки — как раньше.
const fresh = r => r.cache === 'default' && (r.mode === 'navigate' || /\.(?:js|json|html|webmanifest)$/.test(new URL(r.url).pathname)) ? {cache: 'no-cache'} : undefined;
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r, fresh(r)).then(res => {
      // ИЗМЕНЕНО: сервер ответил ошибкой (5xx) — берём последнюю сохранённую копию, если она есть. 404 — это «файла ещё нет», его не подменяем
      if (res.status >= 500) return caches.match(r, {ignoreSearch: true}).then(c => c || res);
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, {ignoreSearch: true}).then(c => c || Response.error()))
  );
});
