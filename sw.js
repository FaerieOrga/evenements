// Reçoit les notifications de Faérie, même appli fermée.
// Ne met rien en cache : la page se charge toujours dans sa dernière version.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { texte: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titre || 'Faérie', {
    body: d.texte || '', tag: d.tag || undefined, icon: 'icone.png', badge: 'badge.png', data: { cible: d.cible || '' }
  }));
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
