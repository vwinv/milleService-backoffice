/* Service worker — PWA + notifications push simulées (badge / son système). */
const CACHE = 'ms-superviseur-v2'

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache
          .addAll([
            '/espace-superviseur/',
            '/pwa/espace-superviseur.webmanifest',
            '/pwa/icon-192.png',
            '/pwa/icon-512.png',
          ])
          .catch(() => undefined),
      )
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => undefined)
          return res
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match('/espace-superviseur/')),
        ),
    )
    return
  }

  if (url.pathname.startsWith('/pwa/')) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => undefined)
            return res
          }),
      ),
    )
  }
})

async function setBadge(count) {
  try {
    if (!('setAppBadge' in self.navigator)) return
    const n = Number(count) || 0
    if (n > 0) await self.navigator.setAppBadge(n)
    else await self.navigator.clearAppBadge()
  } catch {
    /* unsupported */
  }
}

async function showNotif(payload) {
  const title = payload?.title || 'Mille Services — Superviseur'
  const body = payload?.body || 'Nouvelle notification'
  const badgeCount = payload?.badgeCount
  const url = payload?.url || '/espace-superviseur/notifications'
  const tag = payload?.tag || `ms-superviseur-${Date.now()}`

  if (badgeCount != null) await setBadge(badgeCount)

  await self.registration.showNotification(title, {
    body,
    icon: '/pwa/icon-192.png?v=4',
    badge: '/pwa/icon-192.png?v=4',
    image: undefined,
    tag,
    renotify: true,
    requireInteraction: false,
    silent: false,
    vibrate: [180, 80, 180],
    data: { url, badgeCount },
    actions: [
      { action: 'open', title: 'Voir' },
      { action: 'dismiss', title: 'Plus tard' },
    ],
  })
}

/** Messages depuis la page (simulation / sync badge). */
self.addEventListener('message', (event) => {
  const data = event.data || {}
  if (data.type === 'SHOW_NOTIFICATION') {
    event.waitUntil(showNotif(data.payload || {}))
  }
  if (data.type === 'SET_BADGE') {
    event.waitUntil(setBadge(data.count))
  }
  if (data.type === 'CLEAR_BADGE') {
    event.waitUntil(setBadge(0))
  }
})

/** Vrai push Web Push (si un jour branché côté serveur). */
self.addEventListener('push', (event) => {
  let payload = {}
  try {
    payload = event.data ? event.data.json() : {}
  } catch {
    payload = { body: event.data ? event.data.text() : 'Nouvelle notification' }
  }
  event.waitUntil(showNotif(payload))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  if (event.action === 'dismiss') return

  const target = (event.notification.data && event.notification.data.url)
    || '/espace-superviseur/notifications'
  const abs = new URL(target, self.location.origin).href

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client && client.url.includes('/espace-superviseur')) {
          client.focus()
          if ('navigate' in client) return client.navigate(abs)
          return undefined
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(abs)
      return undefined
    }),
  )
})
