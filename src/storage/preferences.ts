import type { Store } from './game'
export const countKey = 'wongpai.preferences.v1'
const legacy = 'wongpai.guide.n'

export function preferences(store: Store) {
  function setCount(n: number) {
    if (!Number.isInteger(n) || n < 2 || n > 8) throw new Error('Invalid count')
    store.setItem(countKey, String(n))
  }
  function count() {
    const value = store.getItem(countKey)
    const saved = value ?? store.getItem(legacy)
    if (saved === null) return 8
    if (!/^[2-8]$/.test(saved)) throw new Error('Invalid count')
    if (value === null) setCount(Number(saved))
    return Number(saved)
  }
  return { setCount, count }
}
