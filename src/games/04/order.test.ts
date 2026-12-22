import { expect, test } from 'vitest'
import { begin, migrate, valid } from './order'
import prompts from './data/topics.json'
test('500 complete orders preserve all 1,000 IDs and avoid the preceding five categories', () => {
  expect(prompts).toHaveLength(1000)
  expect(new Set(prompts.map((p) => p.topic)).size).toBe(1000)
  for (let n = 0; n < 500; n++) {
    const { order, pos } = begin()
    expect(pos).toBe(0)
    expect(order).toHaveLength(1000)
    expect(new Set(order).size).toBe(1000)
    for (const [i, id] of order.entries()) {
      for (let d = 1; d <= Math.min(i, 5); d++)
        if (prompts[order[i - d]].category === prompts[id].category)
          throw Error('Adjacent repeated category')
    }
  }
})
test('migration accepts complete zero-based permutations or a null tombstone', () => {
  const order = Array.from({ length: 1000 }, (_, i) => i)
  const state = { order, pos: 999 }
  expect(migrate(JSON.stringify(state))).toEqual({ players: 8, payload: state })
  expect(migrate('null')).toBeNull()
  expect(valid(null)).toBe(false)
  for (const s of [
    { order, pos: 1000 },
    { order: order.slice(1), pos: 0 },
    { order: [0, ...order.slice(0, 999)], pos: 0 },
    { order: [1000, ...order.slice(1)], pos: 502 },
  ])
    expect(() => migrate(JSON.stringify(s))).toThrow()
})
