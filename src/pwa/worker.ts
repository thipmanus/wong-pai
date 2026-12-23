/// <reference lib="webworker" />
import { offlineCache } from './cache'
import { update } from './updates'

declare const __PRECACHE__: Record<string, string>
const worker = self as unknown as ServiceWorkerGlobalScope
const scope = worker.registration.scope
const cache = offlineCache(worker.caches, scope, '__BUILD_HASH__', __PRECACHE__)

worker.addEventListener('install', (event) => event.waitUntil(cache.install()))
worker.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      await worker.clients.claim()
      await cache.cleanup()
    })(),
  ),
)
worker.addEventListener('fetch', (event) => {
  const response = cache.respond(event.request)
  if (response) event.respondWith(response)
})
worker.addEventListener('message', (event) => {
  const client = event.source
  if (!client || !('id' in client) || !event.ports[0]) return
  async function handle() {
    if (event.data === 'repair') await cache.install()
    const ready = await cache.ready()
    if (event.data === 'update')
      return update(
        scope,
        client as Client,
        await worker.clients.matchAll({ type: 'window', includeUncontrolled: true }),
        ready,
        () => worker.skipWaiting(),
      )
    return ready ? 'ready' : 'incomplete'
  }
  event.waitUntil(
    handle().then(
      (status) => event.ports[0].postMessage(status),
      () => event.ports[0].postMessage('incomplete'),
    ),
  )
})
