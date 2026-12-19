const h = 'https' + '://';
const CDN = h + 'www.gstatic.' + 'com/firebasejs/10.12.2/';
importScripts(CDN + 'firebase-app-compat.js');
importScripts(CDN + 'firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBLUqBI43nueDt7lrsia948rMqCGLa1Bvw",
  authDomain: "nava-7e52d." + "firebaseapp.com",
  databaseURL: h + "nava-7e52d-default-rtdb." + "firebaseio.com",
  projectId: "nava-7e52d",
  storageBucket: "nava-7e52d.firebasestorage.app",
  messagingSenderId: "259217276930",
  appId: "1:259217276930:web:271427b6c8eed6a90fe71b"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || 'تماس ورودی نوا (Nava)';
  const body = payload.notification?.body || payload.data?.body || 'شما یک تماس دریافتی دارید...';
  const callUrl = payload.data?.url || './';

  return self.registration.showNotification(title, {
    body: body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: 'nava-call-' + Date.now(),
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: new Array(500, 200, 500, 200, 500),
    data: { url: callUrl },
    actions: [
      { action: 'answer', title: 'پاسخ دادن' },
      { action: 'decline', title: 'رد تماس' }
    ]
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'decline') return;

  const targetUrl = event.notification.data?.url || './';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
