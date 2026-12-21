const CACHE_NAME = 'sudoku-razem-v5'
const APP_BASE_URL = new URL('./', self.location.href)

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME)
      const shellResponse = await fetch(APP_BASE_URL)
      await cache.put(APP_BASE_URL.href, shellResponse.clone())
      const shellHtml = await shellResponse.text()
      const appAssets = [...shellHtml.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)]
        .map((match) => match[1])
      await cache.addAll([
        new URL('manifest.webmanifest', APP_BASE_URL).href,
        new URL('pwa-icon.svg', APP_BASE_URL).href,
        new URL('pwa-icon-192.png', APP_BASE_URL).href,
        new URL('pwa-icon-512.png', APP_BASE_URL).href,
        ...appAssets,
      ])
    })(),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((cacheName) => cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName)),
      ),
    ),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) {
    return
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const responseCopy = response.clone()
          return caches.open(CACHE_NAME)
            .then((cache) => cache.put(event.request, responseCopy))
            .then(() => response)
            .catch((error) => {
              console.error('Nie udało się zapisać zasobu offline:', error)
              return response
            })
        }
        return response
      })
      .catch(async () => {
        const cachedResponse = await caches.match(event.request)
        if (cachedResponse) return cachedResponse
        if (event.request.mode === 'navigate') {
          return caches.match(APP_BASE_URL.href)
        }
        return Response.error()
      }),
  )
})
