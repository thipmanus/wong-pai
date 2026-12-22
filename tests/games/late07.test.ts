// @vitest-environment jsdom
import { expect, it } from 'vitest'
import * as game from '../../src/games/07'
import { click, get, find, open, dialog } from './lateHarness'

it('recalculates after paired tens and swapping, then stops before drawing a skill', () => {
  open('07', game, 5)
  click('team')
  expect(get('reason').textContent).toContain('ได้แดง 3 ดำ 2 จึงอยู่ทีมแดง')
  for (const [index, result] of [
    [3, 'เหลือ 10 ดำอีกใบ'],
    [1, 'มี 10 แดง ใบเดียว'],
    [0, 'ไม่มี 10 บังคับทีม'],
  ] as const) {
    find('[data-ex="' + index + '"]').click()
    expect(get('reason').textContent).toContain(result)
  }
  click('done')
  find('[data-skill=K]').click()
  click('switch')
  expect(get('story').textContent).toContain('ย้ายไปทีมดำ')
  click('switch')
  expect(get('story').textContent).toContain('อยู่ทีมไหน')
  click('done')
  for (const key of ['J', 'Q']) {
    find('[data-skill=' + key + ']').click()
    expect(dialog()).toContain('ใช้หรือผ่าน')
    click('done')
  }
  click('guess')
  expect(dialog()).toContain('ตานี้คุณไม่ได้จั่วสกิล')
  click('done')
  click('end')
  expect(get('score').textContent).toContain('หยุดก่อนจั่วสกิล')
  click('calc')
  click('done')
  click('back')
  click('end')
  click('again')
  expect(dialog()).toContain('ส่วนเกิน 15 ใบ')
  expect(dialog()).toContain('เสมอทั้งวง')
})
it('advises a table of three to skip', () => {
  open('07', game, 3)
  expect(find('.back-to-hub').textContent).toContain('แนะนำให้ข้าม')
  click('rules')
  expect(dialog()).toContain('แนะนำรออย่างน้อย 4 คน')
})
