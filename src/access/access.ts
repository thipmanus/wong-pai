import { verify } from './verify'
export const accessKey = 'wongpai.access.v1'

export function access(digest: string) {
  let pending: symbol | undefined
  let temporary = false
  let forced = false
  function allowed() {
    if (forced) return false
    if (temporary) return true
    try {
      const saved = JSON.parse(localStorage.getItem(accessKey) ?? 'null')
      return saved?.version === 1 && saved.unlocked === true && Object.keys(saved).length === 2
    } catch {
      return false
    }
  }
  function cancel() {
    temporary = false
    pending = undefined
  }
  function lock() {
    cancel()
    forced = true
    try {
      localStorage.removeItem(accessKey)
      return localStorage.getItem(accessKey) === null
    } catch {
      return false
    }
  }
  async function unlock(input: string) {
    if (pending) return 'ignored'
    const request = Symbol()
    pending = request
    try {
      const accepted = await verify(input, digest)
      if (request !== pending) return 'ignored'
      if (!accepted) return 'invalid'
      forced = false
      try {
        localStorage.setItem(accessKey, JSON.stringify({ version: 1, unlocked: true }))
        if (allowed()) return 'ok'
      } catch {}
      temporary = true
      return 'temporary'
    } catch {
      return 'unavailable'
    } finally {
      if (pending === request) pending = undefined
    }
  }
  return { allowed, lock, unlock, cancel }
}
