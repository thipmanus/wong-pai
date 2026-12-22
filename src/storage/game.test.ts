// @vitest-environment jsdom
import { it, expect, beforeEach } from 'vitest'
import { session } from './game'
beforeEach(() => localStorage.clear())
const module = {
  legacyKey: 'prior',
  migrate: (raw: string) => (raw === '0' ? null : { payload: Number(raw), players: 8 }),
  valid: (value: unknown) => Number.isInteger(value) && Number(value) > 0 && Number(value) <= 20,
}
const open = () => session(localStorage, '02', module)
it('resumes the committed target and original number of players, retaining unrelated data', () => {
  const first = open()
  expect(first.current).toBe(null)
  first.save(13, 5)
  expect(open().current).toEqual({ payload: 13, players: 5 })
  first.save(1, 5)
  expect(open().current?.payload).toBe(1)
  localStorage.setItem('neighbor', 'value')
  first.end()
  expect(open().current).toBe(null)
  expect(localStorage.getItem('neighbor')).toBe('value')
})

it('migrates a legacy score once, preserving the source after ending', () => {
  localStorage.setItem('prior', '20')
  expect(open().current).toEqual({ payload: 20, players: 8 })
  expect(open().current?.payload).toBe(20)
  open().end()
  expect(open().current).toBe(null)
  expect(localStorage.getItem('prior')).toBe('20')
})
it('validates both legacy and new input before writing', () => {
  const s = open()
  expect(() => s.save(30, 5)).toThrow()
  expect(() => s.save(1, 9)).toThrow()
  localStorage.setItem('prior', 'bad')
  expect(() => open()).toThrow()
  expect(localStorage.length).toBe(1)
})
it('rejects stale commands from another tab', () => {
  const a = open(),
    b = open()
  a.save(13, 4)
  expect(() => b.save(20, 6)).toThrow()
  expect(open().current?.payload).toBe(13)
})
it.each([
  '{',
  'null',
  '{"schemaVersion":2}',
  '{"schemaVersion":1,"revision":1,"sessionId":"s","payload":34,"playerCount":8}',
])('does not overwrite malformed or future saves: %s', (raw) => {
  localStorage.setItem('wongpai.game.02', raw)
  expect(() => open()).toThrow()
  expect(localStorage.getItem('wongpai.game.02')).toBe(raw)
})
