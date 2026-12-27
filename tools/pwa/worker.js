// Served as `sw.js`, `offline.ts` having filled in the two constants below. Not bundled.
const VERSION = '__VERSION__'
const FILES = '__FILES__'

const PREFIX = 'helheim-break-'
const CACHE = PREFIX + VERSION

// Past the cache of the browser, which may still hold files of the version before.
const store = async () => {
  const cache = await caches.open(CACHE)
  await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))
}

// Whoever plays in another tab still needs the files of the version before.
const isShared = async () => {
  const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  return pages.filter(({ url }) => url.startsWith(self.registration.scope)).length > 1
}

const clean = async () => {
  if (!(await isShared())) {
    const names = await caches.keys()
    await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)))
  }
  await self.clients.claim()
}

// All from the same version, network or not, but for a page opened before it.
const answer = async (request) => {
  const cache = await caches.open(CACHE)
  const kept = await cache.match(request.mode === 'navigate' ? 'index.html' : request, { ignoreSearch: true })
  return kept ?? (await caches.match(request, { ignoreSearch: true })) ?? fetch(request)
}

self.addEventListener('install', (event) => event.waitUntil(store()))
self.addEventListener('activate', (event) => event.waitUntil(clean()))
self.addEventListener('message', ({ data }) => data === 'activate' && self.skipWaiting())
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method === 'GET' && new URL(request.url).origin === location.origin) event.respondWith(answer(request))
})
