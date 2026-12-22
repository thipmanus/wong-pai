// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import * as game from '../../src/games/10'
import { find, open, dialog, get } from './lateHarness'

function button(label: string) {
  const target = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
    b.textContent?.includes(label),
  )
  expect(target, label).toBeDefined()
  return target!
}

it.each([2, 3, 4, 5, 6, 7, 8])('seats one to %i clockwise starting at the bottom', (n) => {
  open('10', game, n)
  button('สุ่มคนเริ่มเกม').click()
  expect(document.querySelectorAll('.seat')).toHaveLength(n)
  expect(find('.seat').style.getPropertyValue('--y')).toBe('92%')
  expect(find('.seat').textContent).toBe('1')
  if (n > 2)
    expect(parseFloat(find('.seat:nth-child(2)').style.getPropertyValue('--x'))).toBeLessThan(50)
  expect(Number(find('.seat.on').textContent)).toBeLessThanOrEqual(n)
  button('สุ่มอีกครั้ง').click()
  button('เริ่มเล่น').click()
  button('กติกา').click()
  if (n === 2) {
    expect(dialog()).not.toContain('ส่งต่อ')
    expect(dialog()).toContain('ตอบทันที')
  } else expect(dialog()).toContain('คนสุดท้ายต้องตอบ')
  expect(dialog()).toContain('คนส่งล่าสุด')
  button('เข้าใจแล้ว').click()
  expect(Array.from(document.querySelectorAll('tbody td'), (td) => td.textContent)).toEqual([
    'เชื่อ',
    'คนส่งล่าสุด',
    'คุณ',
    'ไม่เชื่อ',
    'คุณ',
    'คนส่งล่าสุด',
  ])
})

it('restores the selected seat, allows undo after finish and uses the next count only after restart', () => {
  localStorage.setItem('wongpai.bluff.v1', '5')
  open('10', game, 2)
  button('ที่นั่ง 5').click()
  expect(find('.seat.on').textContent).toBe('5')
  find('.close').click()
  button('เริ่มเกมใหม่').click()
  button('เล่นเกมเดิมต่อ').click()
  button('จบเกม').click()
  const yes = button('ยืนยันจบเกม')
  yes.click()
  yes.click()
  expect(get('actions').textContent).toContain('จบเกมแล้ว')
  open('10', game)
  button('กลับไปเล่นต่อ').click()
  expect(get('actions').textContent).toContain('ที่นั่ง 5')
  button('เริ่มเกมใหม่').click()
  button('สุ่มคนเริ่มใหม่').click()
  expect(document.querySelectorAll('.seat')).toHaveLength(2)
  button('เริ่มเล่น').click()
  button('จบเกม').click()
  button('ยืนยันจบเกม').click()
  button('เริ่มเกมใหม่').click()
  expect(dialog()).toContain('ใครเริ่มก่อน')
})
it('validates old signed seats and refuses a result that cannot be saved', () => {
  expect(game.migrate('0')).toBeNull()
  expect(game.migrate('-8')).toEqual({ players: 8, payload: -8 })
  expect(() => game.migrate('9')).toThrow()
  expect(game.valid(-6, 5)).toBe(false)
  const { warn } = open('10', game, 5)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('quota')
  })
  button('สุ่มคนเริ่มเกม').click()
  expect(warn).toHaveBeenCalledOnce()
  expect(dialog()).toBeUndefined()
})
