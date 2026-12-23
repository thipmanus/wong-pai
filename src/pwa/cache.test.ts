import { it, expect } from 'vitest'
import { offlineCache } from './cache'

const base = 'https://example.com/wong-pai/'
const entries = { 'index.html': 'sha256-abc', 'assets/main.js': 'sha256-xyz' }
function fixture() {
  const data = new Map<string, Response>()
  let ok = true
  const stored = new Map<string, Map<string, Response>>()
  const cacheStore = {
    keys: async () => [...stored.keys()],
    delete: async (k: string) => stored.delete(k),
    open: async (k: string) => {
      const table = stored.get(k) ?? new Map()
      stored.set(k, table)
      return {
        keys: async () => [...table.keys()].map((url) => new Request(url)),
        match: async (url: string) => table.get(url)?.clone(),
        addAll: async (requests: Request[]) => {
          if (!ok) throw Error('missing asset')
          for (const req of requests) {
            expect(req.integrity).toBe(req.url.endsWith('js') ? 'sha256-xyz' : 'sha256-abc')
            table.set(req.url, new Response(req.url.endsWith('js') ? 'javascript' : 'shell'))
          }
        },
      }
    },
  }
  stored.set('unrelated', data)
  return {
    cache: (ver: string, scope = base) =>
      offlineCache(cacheStore as unknown as CacheStorage, scope, ver, entries),
    keys: cacheStore.keys,
    missing: () => {
      ok = false
    },
    evict: () => {
      for (const table of stored.values()) table.delete(base + 'assets/main.js')
    },
  }
}
it('is ready only when all files are cached and repairs eviction on retry', async () => {
  const f = fixture(),
    cache = f.cache('v1')
  expect(await cache.ready()).toBe(false)
  await cache.install()
  expect(await cache.ready()).toBe(true)
  f.evict()
  expect(await cache.ready()).toBe(false)
  await cache.install()
  expect(await cache.ready()).toBe(true)
})
it('serves only in-scope app GETs with index fallback limited to app navigation', async () => {
  const f = fixture(),
    cache = f.cache('v1')
  await cache.install()
  const response = (url: string, method = 'GET') => cache.respond(new Request(url, { method }))
  expect(await (await response(base + '?q=1'))?.text()).toBe('shell')
  expect(await (await response(base + 'index.html'))?.text()).toBe('shell')
  expect(await (await response(base + 'assets/main.js'))?.text()).toBe('javascript')
  expect(response(base + 'assets/main.js', 'POST')).toBeUndefined()
  expect(response(base + 'assets/missing.js')).toBeUndefined()
  expect(response(base + 'icons/404.png')).toBeUndefined()
  expect(response('https://outside.example/wong-pai/')).toBeUndefined()
  expect(response('https://example.com/')).toBeUndefined()
})
it('keeps old builds usable after failed update and limits cleanup to this scope', async () => {
  const f = fixture(),
    cache = f.cache('v1'),
    v2 = f.cache('v2'),
    neighbor = f.cache('v0', 'https://example.com/')
  await cache.install()
  await neighbor.install()
  f.missing()
  await expect(v2.install()).rejects.toThrow()
  expect(await cache.ready()).toBe(true)
  expect(await neighbor.ready()).toBe(true)
  expect(await f.keys()).toHaveLength(3)
})
it('removes obsolete versions only after successful activation', async () => {
  const f = fixture(),
    cache = f.cache('v1'),
    v2 = f.cache('v2'),
    neighbor = f.cache('v0', 'https://example.com/')
  await cache.install()
  await neighbor.install()
  await v2.install()
  expect(await f.keys()).toHaveLength(4)
  await v2.cleanup()
  expect(await f.keys()).toHaveLength(3)
  expect(await v2.ready()).toBe(true)
  expect(await neighbor.ready()).toBe(true)
  expect(await f.keys()).toContain('unrelated')
})
it('never destroys the last good cache if network repair fails', async () => {
  const f = fixture(),
    cache = f.cache('v1')
  await cache.install()
  f.evict()
  f.missing()
  await expect(cache.install()).rejects.toThrow()
  expect(await (await cache.respond(new Request(base)))?.text()).toBe('shell')
})
