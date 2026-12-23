import { expect, it, vi } from 'vitest'

it('handles the worker install, control, fetch and message lifecycle at a nested scope', async () => {
  const scope = 'https://local.example/wong-pai/'
  const client = { url: scope, id: 'hub' }
  const storage = new Map<string, Response>()
  const used: string[] = []
  const files = { 'index.html': 'sha256-abc', 'assets/lazy.js': 'sha256-xyz' }
  let online = true
  const worker = Object.assign(new EventTarget(), {
    registration: { scope },
    skipWaiting: async () => {
      used.push('switched')
    },
    clients: {
      claim: async () => {
        used.push('claimed')
      },
      matchAll: async () => [client],
    },
    caches: {
      keys: async () => ['unrelated'],
      open: async () => ({
        addAll: async (requests: Request[]) => {
          if (!online) throw Error('offline')
          for (const req of requests) storage.set(req.url, new Response(req.url))
        },
        keys: async () => [...storage.keys()].map((url) => new Request(url)),
        match: async (url: string) => storage.get(url)?.clone(),
      }),
    },
  })
  function dispatch(type: string, properties: object = {}) {
    let pending: Promise<unknown> | undefined
    const accept = (p: Promise<unknown>) => {
      pending = p
    }
    worker.dispatchEvent(
      Object.assign(new Event(type), { waitUntil: accept, respondWith: accept, ...properties }),
    )
    return pending
  }
  async function message(data: string) {
    let received: unknown
    await dispatch('message', {
      data,
      source: client,
      ports: [
        {
          postMessage: (m: string) => {
            received = m
          },
        },
      ],
    })
    return received
  }
  vi.stubGlobal('self', worker)
  vi.stubGlobal('__PRECACHE__', files)
  try {
    await import('./worker')
    expect(dispatch('message', { source: null })).toBeUndefined()
    await dispatch('install')
    expect(used).toEqual([])
    await dispatch('activate')
    expect(used).toEqual(['claimed'])
    expect(await message('status')).toBe('ready')
    online = false
    expect(dispatch('fetch', { request: new Request('https://other.example/') })).toBeUndefined()
    const response = await dispatch('fetch', { request: new Request(scope) })
    expect(await (response as Response).text()).toBe(scope + 'index.html')
    storage.delete(scope + 'assets/lazy.js')
    expect(await message('status')).toBe('incomplete')
    expect(await message('repair')).toBe('incomplete')
    expect(await message('update')).toBe('incomplete')
    expect(used).toEqual(['claimed'])
    online = true
    expect(await message('repair')).toBe('ready')
    expect(await message('update')).toBe('updating')
    expect(used).toEqual(['claimed', 'switched'])
  } finally {
    vi.unstubAllGlobals()
  }
})
