const h = 'https' + '://';
const CDN = h + 'www.gstatic.com/firebasejs/10.12.2/';

importScripts(CDN + 'firebase-app-compat.js');
importScripts(CDN + 'firebase-messaging-compat.js');

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(clients.claim());
});

firebase.initializeApp({
  apiKey: "AIzaSyBLUqBI43nueDt7lrsia948rMqCGLa1Bvw",
  authDomain: "nava-7e52d.firebaseapp.com",
  databaseURL: h + "nava-7e52d-default-rtdb.firebaseio.com",
  projectId: "nava-7e52d",
  storageBucket: "nava-7e52d.firebasestorage.app",
  messagingSenderId: "259217276930",
  appId: "1:259217276930:web:271427b6c8eed6a90fe71b"
});

function showNavaBgNotif(title, body, callUrl, isCall) {
  const vibration = [];

  for (let i = 0; i < (isCall ? 30 : 2); i++) {
    vibration.push(600, 300);
  }

  return self.registration.showNotification(title, {
    body,
    tag: isCall
      ? 'nava-incoming-call-' + Date.now()
      : 'nava-msg-' + Date.now(),
    renotify: true,
    requireInteraction: !!isCall,
    silent: false,
    vibrate: vibration,
    data: {
      url: callUrl || './',
      isCall: !!isCall
    },
    actions: isCall ? [
      { action: 'answer', title: '📞 پاسخ دادن' },
      { action: 'decline', title: '❌ رد تماس' }
    ] : []
  });
}

self.addEventListener('push', event => {
  let d = {};

  try {
    d = event.data ? event.data.json() : {};
  } catch (e) {
    d = {
      data: {
        title: 'پیام جدید نوا',
        body: event.data ? event.data.text() : ''
      }
    };
  }

  const n = d.notification || {};
  const dt = d.data || {};

  const title = n.title || dt.title || dt.callerName || 'پیام جدید نوا';
  const body = n.body || dt.body || 'شما یک پیام جدید دارید.';
  const callUrl = dt.url || './';

  const isCall = dt.isCall === true || dt.isCall === 'true';

  event.waitUntil(
    showNavaBgNotif(title, body, callUrl, isCall)
  );
});

self.addEventListener('notificationclick', event => {
  const targetUrl = event.notification.data?.url || './';

  event.notification.close();

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }

      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
