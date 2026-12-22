// @vitest-environment jsdom
import { it, expect, beforeEach, vi } from 'vitest'
import { gameContext } from './context'
const valid = (n: unknown) => typeof n === 'number' && n > 0 && n <= 20
const warn = vi.fn()
let controller: AbortController
const enter = (id = '02', validator: (value: unknown) => boolean = valid) =>
  gameContext(
    localStorage,
    id,
    { valid: validator },
    { root: document.body, signal: controller.signal, lock: vi.fn(), go: vi.fn() },
    warn,
  )
beforeEach(() => {
  controller = new AbortController()
  localStorage.clear()
  warn.mockClear()
  return () => {
    vi.restoreAllMocks()
  }
})
it('keeps guide changes separate from active sessions and forgets only the ended game', () => {
  const g = enter()
  expect(g.save(10, 6)).toBe(true)
  const guide = enter('guide')
  expect(guide.active('02')).toBe(true)
  expect(guide.setCount(3)).toBe(true)
  expect(guide.n).toBe(3)
  const resumed = enter()
  expect([resumed.n, resumed.saved]).toEqual([6, 10])
  expect(resumed.end()).toBe(true)
  expect(resumed.n).toBe(3)
  expect(guide.active('02')).toBe(false)
})
it('keeps old state after quota failures, refuses late callbacks', () => {
  const g = enter()
  g.save(4, 3)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('quota')
  })
  expect(g.save(17)).toBe(false)
  expect(g.end()).toBe(false)
  expect(g.setCount(6)).toBe(false)
  expect(warn).toHaveBeenCalled()
  expect(g.saved).toBe(4)
  vi.restoreAllMocks()
  controller.abort()
  expect(g.save(19)).toBe(false)
  expect(g.end()).toBe(false)
  expect(g.setCount(6)).toBe(false)
  expect(enter().saved).toBe(4)
})
it('retains history on game 01 home while using the new count', () => {
  const g = enter('01', () => true)
  expect(g.save({ screen: 'rule' }, 13)).toBe(true)
  expect(enter('hub').active('01')).toBe(true)
  expect(g.save({ screen: 'home' }, 13)).toBe(true)
  expect(enter('hub').active('01')).toBe(false)
  const home = enter('01', () => true)
  expect(home.n).toBe(8)
  expect(home.saved).toEqual({ screen: 'home' })
})
it('isolates corrupt preferences or unrelated games', () => {
  localStorage.setItem('wongpai.preferences.v1', 'bad')
  localStorage.setItem('wongpai.game.03', 'bad')
  expect(enter().n).toBe(8)
  expect(enter('hub').active('03')).toBe(false)
  expect(warn).toHaveBeenCalled()
})
it('distinguishes an ended game from an unopened one across reloads', () => {
  const game = enter('05')
  expect(game.ended).toBe(false)
  game.save(1)
  game.end()
  expect(enter('05').ended).toBe(true)
  const restarted = enter('05')
  restarted.save(1)
  expect(restarted.ended).toBe(false)
})
it('retains the inactive game 03 setup without a resume label', () => {
  enter('03', () => true).save(0, 4)
  expect(enter('hub').active('03')).toBe(false)
  expect(enter('03', () => true).n).toBe(4)
})
