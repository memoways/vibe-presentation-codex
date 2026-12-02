import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'

const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter(file => file.isFile()).map(file => file.parentPath.replace(/^dist\/?/, '') + '/' + file.name)
  .map(file => './' + file.replace(/^\//, '')).sort()
const hash = createHash('sha256')
for (const file of files) hash.update(file).update(await readFile('dist/' + file))
const cache = 'vibe-deck-' + hash.digest('hex').slice(0, 16)

await writeFile('dist/sw.js', `
const cacheName = ${JSON.stringify(cache)}
const files = ${JSON.stringify(files)}
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' })))
  ))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names
    .filter(name => name.startsWith('vibe-deck-') && name !== cacheName)
    .map(name => caches.delete(name)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  const url = new URL(request.url)
  const root = new URL('./', self.registration.scope)
  if (request.mode === 'navigate' && (url.pathname === root.pathname || url.pathname === root.pathname + 'index.html')) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(new URL('index.html', root))).then(response => response || fetch(request)))
  } else {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(request, { ignoreVary: true })).then(response => response || fetch(request)))
  }
})
`)
