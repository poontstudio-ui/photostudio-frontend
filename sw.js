// Уведомления веб-версии (web push). Страницу этот файл намеренно НЕ кэширует и запросы
// не перехватывает: после деплоя все сразу получают свежую версию.
// Сообщение собирает сервер (lib/push-message.js): { title, body, tag, open }.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let m = {};
  try{ m = e.data.json(); }catch(err){}
  // Показать что-то нужно всегда: за «тихие» пуши браузер отзывает подписку.
  e.waitUntil(self.registration.showNotification(m.title || 'Poont', {
    body: m.body || '',
    tag: m.tag || 'poont', renotify: true,   // новое о той же брони заменяет прежнее, но со звуком
    icon: 'icons/icon-192.png', badge: 'icons/badge-96.png',
    data: { open: m.open || '' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const open = (e.notification.data || {}).open;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type:'window', includeUncontrolled:true });
    const w = wins.find(c => c.url.startsWith(self.registration.scope));
    // Страница уже открыта — не перезагружаем её: там может быть недописанная бронь.
    if(w){ w.postMessage({ open }); await w.focus(); return; }
    await self.clients.openWindow(self.registration.scope + (open ? '?open=' + encodeURIComponent(open) : ''));
  })());
});
