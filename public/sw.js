const CACHE_NAME = 'sudoku-razem-v3'

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME)
      const shellResponse = await fetch('/')
      await cache.put('/', shellResponse.clone())
      const shellHtml = await shellResponse.text()
      const appAssets = [...shellHtml.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)]
        .map((match) => match[1])
      await cache.addAll(['/manifest.webmanifest', '/pwa-icon.svg', ...appAssets])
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
          return caches.match('/')
        }
        return Response.error()
      }),
  )
})
