import { expect, test } from 'vitest'
import { start, draw, choices } from './round'
import { valid, migrate } from './save'
test('readTable1 preserves the ID, examples and history but opens safely', () => {
  const g = start(12)
  draw(g)
  expect(migrate(JSON.stringify(g))).toEqual({ players: 13, payload: { ...g, screen: 'hide' } })
  choices(g)
  g.screen = 'guess'
  g.chosen = 1
  expect(migrate(JSON.stringify(g))).toEqual({
    players: 13,
    payload: { ...g, screen: 'pass', chosen: null },
  })
  expect(valid(g, 8)).toBe(false)
  expect(valid({ ...g, options: [0, 0, 0] }, 13)).toBe(false)
  expect(valid({ ...g, turn: 13 }, 13)).toBe(false)
  expect(valid({ ...g, seen: [[], [], [], [], [999]] }, 13)).toBe(false)
  expect(valid({ ...g, ex: [null, null] }, 13)).toBe(false)
  expect(valid({ ...g, id: -1 }, 13)).toBe(false)
})
test('legacy setup with no seen property remembers rule zero and malformed data fails closed', () => {
  const legacy = { screen: 'home', count: 7, mode: 0, id: 0, used: [], turn: 1, chosen: null }
  expect(migrate(JSON.stringify(legacy))?.payload.seen[1]).toEqual([0])
  expect(() => migrate('{"screen":"home"}')).toThrow()
  expect(() => migrate('null')).toThrow()
})
