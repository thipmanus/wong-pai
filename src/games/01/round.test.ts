import { expect, test } from 'vitest'
import { rules } from './engine'
import { start, randomMode, draw, choices, submit, examples, cover } from './round'

test('manual and random draws use the same per-level history until exhausted', () => {
  expect([0, 0.2499, 0.25, 0.6499, 0.65, 0.8999, 0.9, 0.999].map(randomMode)).toEqual([
    1, 1, 2, 2, 3, 3, 4, 4,
  ])
  const g = start(7)
  draw(g)
  const level = rules[g.id!].level
  const i = g.seen.findIndex((bucket) => bucket.length > 0)
  g.mode = i
  const n = rules.filter((rule) => rule.level === level).length
  for (let j = 1; j < n; j++) draw(g)
  expect(new Set(g.seen[i]).size).toBe(n)
  const previous = g.id
  draw(g)
  expect(g.id).not.toBe(previous)
  expect(g.seen[i]).toEqual([g.id])
})

test('valid examples and fresh same-level decoys for all 12 guessers across all rules', () => {
  for (const [id, rule] of rules.entries()) {
    const g = { ...start(12), id, ex: examples(id) }
    expect(new Set(g.ex.flat().filter(Boolean).map(String)).size).toBe(rule.memory ? 8 : 6)
    for (const [p, a, b, q] of g.ex) {
      expect(rule.test(a, p, q ?? p)).toBe(true)
      expect(rule.test(b, p, q ?? p)).toBe(false)
    }
    choices(g)
    for (let turn = 1; turn <= 12; turn++) {
      expect(g.turn).toBe(turn)
      expect(new Set(g.options).size).toBe(3)
      expect(new Set(g.used).size).toBe(turn * 2)
      expect(g.options.every((i) => rules[i].level === rule.level)).toBe(true)
      g.screen = 'guess'
      const winner = { ...g, chosen: g.options.indexOf(id) }
      submit(winner)
      expect(winner.screen).toBe('win')
      g.chosen = g.options.findIndex((i) => i !== id)
      submit(g)
      submit(g)
      expect(g.screen).toBe(turn === 12 ? 'lost' : 'pass')
    }
  }
})

test('cover replaces the secret or unsubmitted guess with a safe handoff', () => {
  const g = start(4)
  draw(g)
  cover(g)
  expect(g.screen).toBe('hide')
  choices(g)
  g.screen = 'guess'
  g.chosen = 1
  cover(g)
  expect(g.screen).toBe('pass')
  expect(g.chosen).toBeNull()
})

test('10,000 uniform fractions produce exactly the published level weights', () => {
  const totals = [0, 0, 0, 0, 0]
  for (let k = 0; k < 10000; k++) totals[randomMode((k + 0.5) / 10000)]++
  expect(totals).toEqual([0, 2500, 4000, 2500, 1000])
})
test('12,500 draws avoid repeated ids even across bucket refill', () => {
  for (let mode = 0; mode <= 4; mode++) {
    const g = { ...start(7), mode }
    const buckets = new Map<string, Set<number>>()
    for (let i = 0; i < 2500; i++) {
      const last = g.id
      draw(g)
      const id = g.id!
      if (last === id) throw Error('consecutive duplicate')
      const { level } = rules[id]
      const seen = buckets.get(level) ?? new Set<number>()
      if (!seen.size) buckets.set(level, seen)
      if (seen.size === rules.filter((r) => r.level === level).length) seen.clear()
      if (seen.has(id)) throw Error('repeated rule before exhausting level')
      seen.add(id)
    }
  }
})
