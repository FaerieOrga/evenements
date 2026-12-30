// Reçoit les notifications de Faérie, même appli fermée.
// Ne met rien en cache : la page se charge toujours dans sa dernière version.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { texte: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    await self.registration.showNotification(d.titre || 'Faérie', {
      body: d.texte || '', tag: d.tag || undefined, renotify: !!d.tag, icon: 'icone.png', badge: 'badge.png', data: { cible: d.cible || '' }
    });
    // pastille rouge sur l'icône de l'appli, puis pastilles dans la page si elle est ouverte
    try {
      if (self.navigator.setAppBadge) await self.navigator.setAppBadge(Math.max(1, (await self.registration.getNotifications()).length));
    } catch (err) {}
    for (const p of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) p.postMessage({ nouveau: true });
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const cible = (e.notification.data && e.notification.data.cible) || '';
  e.waitUntil((async () => {
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const p of pages) {
      if (new URL(p.url).pathname.replace(/index\.html$/, '') !== new URL('./', self.location).pathname) continue;
      p.postMessage({ ouvrir: cible });
      return p.focus();
    }
    return self.clients.openWindow('./' + (cible ? '?ouvrir=' + encodeURIComponent(cible) : ''));
  })());
});
