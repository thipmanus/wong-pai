import { describe, expect, it } from 'vitest'
import { seat, setup } from '../../src/shared/setup'
import tableMath from './table-math.json'

describe('table guide', () => {
  // Numerical projections of the original setup-70 contract, independent of our formulas.
  it.each(tableMath)(
    'matches the $people-player deal for game $game',
    ({ people, game, status, math }) => {
      expect(setup(people)[game - 1]).toMatchObject({ game, status, math })
    },
  )
})

it('explains the combined D20 game and removes prototype-only advice', () => {
  const rows = setup(5)
  expect(rows[1].tips.join(' ')).toContain('D20')
  expect(rows[1].tips.join(' ')).toContain('Q ดูไพ่บนสุด 5 ใบ')
  expect(rows[8].tips.join(' ')).toContain('20 ใบ')
  expect(rows[9].tips.join(' ')).not.toMatch(/สุ่มได้ถึง 8|ในคู่มือนี้แทน/)
  expect(setup(2)[0].tips.join(' ')).not.toContain('หน้าเกมเดิม')
})

it('shows two-player responses and distinct central layouts', () => {
  expect(setup(2)[9].tips.join(' ')).toContain('ตอบเชื่อหรือไม่เชื่อทันที')
  for (const [n, high, size, layout] of [
    [2, '5', 10, '2 แถว แถวละ 5 ใบ'],
    [3, '6', 9, '3 แถว แถวละ 3 ใบ'],
    [5, '9', 11, '3 แถว 4 + 4 + 3 ใบ'],
    [7, 'J', 9, '3 แถว แถวละ 3 ใบ'],
    [8, 'K', 12, '3 แถว แถวละ 4 ใบ'],
  ] as const) {
    const row = setup(n)[7]
    expect(row.summary).toContain('A–' + high + ' ครบ 4 ดอก')
    expect(row.summary).toContain('คว่ำกลาง ' + size + ' ใบ')
    expect(row.tips.join(' ')).toContain(layout)
  }
})

it.each([1, 9, 2.5, NaN, Infinity])('rejects invalid count %d', (n) => {
  expect(() => setup(n)).toThrow(RangeError)
  expect(() => seat(n)).toThrow(RangeError)
})

it('uses the full clockwise range and retries uneven bytes', () => {
  const values = [255, 251, 0]
  expect(seat(7, () => values.shift()!)).toBe(7)
  expect(seat(2, () => 0)).toBe(1)
  expect(seat(8, () => 255)).toBe(8)
  const n = seat(3)
  expect([1, 2, 3]).toContain(n)
})
