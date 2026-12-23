export function offlineCache(
  store: CacheStorage,
  scope: string,
  version: string,
  files: Record<string, string>,
) {
  const prefix = 'wongpai:' + encodeURIComponent(scope) + ':'
  const name = prefix + version
  const entries = new Map(
    Object.entries(files).map(([file, hash]) => [new URL(file, scope).href, hash]),
  )
  async function ready() {
    const keys = await (await store.open(name)).keys()
    const present = new Set(keys.map((r) => r.url))
    return [...entries.keys()].every((url) => present.has(url))
  }
  async function install() {
    const cache = await store.open(name)
    const requests = Array.from(
      entries,
      ([url, integrity]) =>
        new Request(url, { integrity, cache: 'reload', mode: 'same-origin', redirect: 'error' }),
    )
    // addAll is an atomic batch. Keep existing entries on a failed repair.
    try {
      await cache.addAll(requests)
    } catch (error) {
      if (!(await cache.keys()).length) await store.delete(name)
      throw error
    }
  }
  async function cleanup() {
    const old = (await store.keys()).filter((k) => k.startsWith(prefix) && k !== name)
    await Promise.all(old.map((k) => store.delete(k)))
  }
  function respond(request: Request) {
    if (request.method !== 'GET') return
    const url = new URL(request.url)
    url.search = ''
    url.hash = ''
    const key = url.href === scope ? scope + 'index.html' : url.href
    if (!entries.has(key)) return
    return store
      .open(name)
      .then((cache) => cache.match(key))
      .then((hit) => hit ?? fetch(request))
  }
  return { ready, install, cleanup, respond }
}
