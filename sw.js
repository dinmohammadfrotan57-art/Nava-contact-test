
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

function showNavaBgNotif(title, body, callUrl, isCall) {
  const ringVibrate = [];
  for (let i = 0; i < (isCall ? 25 : 2); i++) ringVibrate.push(500, 300);

  return self.registration.showNotification(title, {
    body: body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: isCall ? 'nava-incoming-call' : 'nava-msg-' + Date.now(),
    renotify: true,
    requireInteraction: !!isCall,
    vibrate: ringVibrate,
    data: { url: callUrl || './' },
    actions: isCall ? [
      { action: 'answer', title: '📞 پاسخ دادن' },
      { action: 'decline', title: '❌ رد تماس' }
    ] : []
  });
}

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || '📞 تماس ورودی نوا (Nava)';
  const body = payload.notification?.body || payload.data?.body || 'شما یک تماس دریافتی دارید...';
  const callUrl = payload.data?.url || './';
  const isCall = title.includes('تماس') || body.includes('تماس');
  return showNavaBgNotif(title, body, callUrl, isCall);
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
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data.json(); } catch (e) {}
  const title = d.notification?.title || d.data?.title || '📞 تماس ورودی نوا (Nava)';
  const body = d.notification?.body || d.data?.body || 'شما یک تماس دریافتی دارید...';
  event.waitUntil(showNavaBgNotif(title, body, './', true));
});
