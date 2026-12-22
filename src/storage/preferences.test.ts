// @vitest-environment jsdom
import { it, expect, beforeEach } from 'vitest'
import { preferences } from './preferences'
beforeEach(() => localStorage.clear())
it('defaults to 8 and persists only counts in 2..8', () => {
  const p = preferences(localStorage)
  expect(p.count()).toBe(8)
  for (const n of [2, 3, 4, 5, 6, 7, 8]) {
    p.setCount(n)
    expect(preferences(localStorage).count()).toBe(n)
  }
  for (const n of [1, 9, 3.2, NaN]) expect(() => p.setCount(n)).toThrow()
  expect(p.count()).toBe(8)
})
it('migrates a valid guide count without touching the source', () => {
  localStorage.setItem('wongpai.guide.n', '4')
  const p = preferences(localStorage)
  expect(p.count()).toBe(4)
  p.setCount(3)
  expect(localStorage.getItem('wongpai.guide.n')).toBe('4')
  expect(preferences(localStorage).count()).toBe(3)
})
it('does not overwrite corrupt preferences on read', () => {
  localStorage.setItem('wongpai.preferences.v1', 'corrupt')
  expect(() => preferences(localStorage).count()).toThrow()
  expect(localStorage.getItem('wongpai.preferences.v1')).toBe('corrupt')
})
