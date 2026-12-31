
const scope = self.registration.scope
const prefix = 'studi-shell:' + scope + ':'
const cacheName = prefix + '430747af43e35b8c'
const urls = ["index.html","manifest.webmanifest","icon-192.png","icon-512.png","assets/index-DQ-gCLBa.css","assets/index-vv1jGIQj.js","assets/nunito-cyrillic-ext-wght-normal-D4X5GqEv.woff2","assets/nunito-cyrillic-wght-normal-CY6AOgYE.woff2","assets/nunito-latin-ext-wght-normal-CXYtwYOx.woff2","assets/nunito-latin-wght-normal-BzFMHfZw.woff2","assets/nunito-vietnamese-wght-normal-U01xdrZh.woff2","labs/studi-fde-workbench-1.0.0.tgz"].map(path => new URL(path, scope).href)
const index = urls[0]

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll(urls.map(url => new Request(url, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  const isShellNavigation = request.mode === 'navigate' && (url.href.split('?')[0] === scope || url.href.split('?')[0] === index)
  if (!isShellNavigation && !urls.includes(request.url)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    // Shell files are identical for every request origin on static hosting.
    return (await cache.match(isShellNavigation ? index : request.url, { ignoreVary: true })) || fetch(request)
  })())
})
