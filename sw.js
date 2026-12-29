// Уведомления «Битвы за Рокуган». Страницу этот файл не хранит и не подменяет: новая версия игры открывается как обычно.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const m = d.message || {}, end = d.event === 'subscription_expiring', cut = (s, n) => String(s == null ? '' : s).slice(0, n);
  const id = cut((m.tags || [])[0], 40), title = end ? 'Битва за Рокуган' : cut(m.title, 60) || 'Битва за Рокуган', body = end ? 'Откройте игру, чтобы уведомления приходили и дальше.' : cut(m.message, 160);
  e.waitUntil((async () => {
    // то же самое уже показала открытая вкладка — заменяем без звука
    const had = await self.registration.getNotifications({ tag: 'rokugan' }).catch(() => []), twin = !!id && had.some(n => n.data && n.data.id === id);
    await self.registration.showNotification(title, { body, icon: 'icon-192.png', tag: /^test/.test(id) ? 'rokugan-test' : 'rokugan', renotify: !twin, silent: twin || undefined, data: { id } });
    try { if (self.navigator.setAppBadge && !/^test/.test(id)) await self.navigator.setAppBadge(1); } catch (x) {}
    try { await (await caches.open('rk-push')).put('last', new Response(JSON.stringify({ id, t: Date.now(), title }))); } catch (x) {}
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const c = L.find(c => c.url.startsWith(self.registration.scope)); return c ? c.focus() : self.clients.openWindow(self.registration.scope + '#go');
  }));
});
