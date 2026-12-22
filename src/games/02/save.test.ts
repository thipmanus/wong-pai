import { expect, test } from 'vitest'
import { migrate, valid } from './save'
test('table-duo-target accepts only 1–20 or zero for ended', () => {
  expect(migrate('0')).toBeNull()
  expect(migrate('13')).toEqual({ players: 8, payload: 13 })
  for (const n of [1, 20]) expect(valid(n, 2)).toBe(true)
  for (const n of ['-1', '21', '1e1', '13.5', '', 'null']) expect(() => migrate(n)).toThrow()
})
