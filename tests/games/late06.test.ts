// @vitest-environment jsdom
import { expect, it } from 'vitest'
import * as game from '../../src/games/06'
import { click, get, find, open, dialog } from './lateHarness'

it('preserves chained J/K, Q saves only a duplicate and the score example', () => {
  open('06', game, 4)
  find('[data-skill=J]').click()
  expect(dialog()).toContain('ถ้าไม่มีคนอื่นให้เลือก ให้ทิ้ง J')
  click('showcase')
  expect(get('outcome').textContent).toContain('จั่วคืน')
  for (const [rank, text] of [
    ['K', 'หยุดได้ทันที'],
    ['Q', 'เกราะ'],
    ['8', 'เว้นแต่มี Q'],
  ]) {
    find('[data-rank="' + rank + '"]').click()
    expect(get('outcome').textContent).toContain(text)
  }
  click('done')
  find('[data-skill=Q]').click()
  expect(dialog()).toContain('กันคำสั่งจั่วของ J หรือคำสั่งหยุดของ K ไม่ได้')
  click('close')
  find('[data-skill=K]').click()
  expect(dialog()).toContain('ให้ทิ้ง K')
  click('close')
  click('demo')
  expect(get('outcome').textContent).toContain('หยุดได้ทันที')
  click('done')
  click('end')
  expect(get('score').hidden).toBe(false)
  expect(get('score').textContent).toContain('1 + 5 + 9 + 0 = 15')
  click('back')
  expect(get('play').hidden).toBe(false)
  click('end')
  click('again')
  expect(dialog()).toContain('ผู้เล่น 4 คน')
  expect(dialog()).toContain('ไพ่หมด')
  click('okay')
})
