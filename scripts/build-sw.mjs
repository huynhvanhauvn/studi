import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'

const dist = new URL('../dist/', import.meta.url)
const assets = (await readdir(new URL('assets/', dist))).sort()
const labs = (await readdir(new URL('labs/', dist))).sort()
const shell = [
  'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  ...assets.map((name) => `assets/${name}`), ...labs.map((name) => `labs/${name}`),
]
const hash = createHash('sha256').update(await readFile(new URL(import.meta.url)))
for (const file of shell) hash.update(await readFile(new URL(file, dist)))

await writeFile(new URL('sw.js', dist), `
const scope = self.registration.scope
const prefix = 'studi-shell:' + scope + ':'
const cacheName = prefix + '${hash.digest('hex').slice(0, 16)}'
const urls = ${JSON.stringify(shell)}.map(path => new URL(path, scope).href)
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
`)
