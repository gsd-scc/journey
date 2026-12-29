// Journey Management service worker: shows the "Update Contact" reminders the server sends.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Update Contact now', {
    body: d.body || '', tag: 'jm-contact', renotify: true, requireInteraction: true,
    icon: 'icon.svg', badge: 'icon.svg', vibrate: [400, 200, 400], data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) if (w.url.includes('/journey/') && !w.url.includes('admin')) { await w.focus(); return; }
    await self.clients.openWindow(e.notification.data && e.notification.data.url || './');
  })());
});
