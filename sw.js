const DB = 'https://nava-7e52d-default-rtdb' + '.firebaseio.com';
let savedId = '';
let bgTimer = null;

self.addEventListener('install', e => {
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SET_ID') {
    savedId = e.data.id || '';
    startBgWatch();
  }
});

function startBgWatch() {
  if (bgTimer) clearInterval(bgTimer);
  if (!savedId) return;
  bgTimer = setInterval(async () => {
    try {
      const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const hasVisible = list.some(c => c.visibilityState === 'visible');
      if (hasVisible) return;

      const res = await fetch(DB + '/calls/' + savedId + '.json');
      const box = await res.json();
      if (box && box.offer) {
        await self.registration.showNotification('📞 تماس ورودی نوا', {
          body: 'تماس از طرف ' + (box.offer.name || box.offer.from),
          tag: 'nava-call',
          renotify: true,
          requireInteraction: true,
          vibrate: [600, 300, 600, 300, 600]
        });
      }
    } catch (e) {}
  }, 4000);
}

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      if (list.length > 0) return list[0].focus();
      return self.clients.openWindow('./');
    })
  );
});
