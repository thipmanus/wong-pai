// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { mount, migrate, valid } from './index'
import { game, button, click } from '../../../tests/integration/test-table'
import roles from './data/roles.json'
test('all eight role cards show their artwork, rank bounds, costs and skills', () => {
  game(mount, 8)
  expect(document.querySelectorAll('.card')).toHaveLength(8)
  const expected = [
    'บอดี้การ์ด',
    'มือปืน',
    'นักมายากล',
    'นักสืบ',
    'นักธุรกิจ',
    'จอมโจร',
    'ทหารรับจ้าง',
    'เจ้าพ่อมาเฟีย',
  ]
  for (const [i, name] of expected.entries()) {
    const selector = '[data-role="' + i + '"]'
    expect(button(selector).textContent).toContain(name)
    expect(button(selector).textContent).toContain(i % 2 ? '7–K' : 'A–6')
    click(selector)
    const panel = button('#sheet')
    expect(panel.querySelector('.portrait')).toBeTruthy()
    for (const item of [name, roles[i].cost, roles[i].text, ...roles[i].notes])
      expect(panel.textContent).toContain(item)
    click('[data-back]')
  }
})
test.each([2, 3])('count %i permits help without drawing a seat', (n) => {
  game(mount, n)
  expect(button('#play').disabled).toBe(true)
  click('#help')
  expect(button('#content').textContent).toContain('0 เหรียญ')
  click('#close')
})
test.each([4, 8])('count %i saves the selected first seat until explicitly ended', (n) => {
  const ctx = game(mount, n)
  click(n === 8 ? '#minus' : '#plus')
  expect(ctx.saved).toBeNull()
  click(n === 8 ? '#plus' : '#minus')
  click('#play')
  const first = Number(button('.bigNumber').textContent)
  expect(first).toBeGreaterThanOrEqual(1)
  expect(first).toBeLessThanOrEqual(n)
  expect(ctx.saved).toBe(first)
  click('#close')
  click('#starter')
  expect(button('#caption').textContent).toBe('คนที่ ' + first + ' เริ่มก่อน')
  click('#close')
  click('#reset')
  click('[data-back]')
  expect(ctx.saved).toBe(first)
  click('#reset')
  click('#yes')
  click('#close')
  click('#end')
  click('#yes')
  expect(ctx.saved).toBeNull()
})
test('legacy seat and count bounds', () => {
  expect(migrate('[5,2]')).toEqual({ players: 5, payload: 2 })
  expect(migrate('[5,0]')).toEqual({ players: 5, payload: 0 })
  expect(valid(4, 4)).toBe(true)
  for (const raw of ['[3,2]', '[6,7]', '[9,5]', '[1]', '[4,"2"]', '{}'])
    expect(() => migrate(raw)).toThrow()
})
test('changing the game-specific draft shows active count only after a successful draw', () => {
  const ctx = game(mount, 8)
  click('#minus')
  expect(ctx.saved).toBeNull()
  click('#play')
  expect(ctx.n).toBe(7)
  expect(button('.back-to-hub').textContent).toContain('เกมนี้ 7 คน')
})
test('failed write never displays a new seat', () => {
  game(mount, 4, null, { save: () => false })
  click('#play')
  expect(button('#started').hidden).toBe(true)
  expect(document.querySelector('dialog')?.open).toBe(false)
})
