// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import * as guide from '../../src/guide/index'
import { click, get, find, open } from '../games/lateHarness'
import { countKey } from '../../src/storage/preferences'

it('uses the last count and only changes the next deal, preserving open rows', () => {
  localStorage.setItem('wongpai.guide.n', '6')
  localStorage.setItem('wongpai.game.09', 'existing')
  const { go } = open('guide', guide)
  expect(find('[aria-pressed=true]').textContent).toBe('6')
  expect(get('games').children).toHaveLength(10)
  click('expand')
  expect(document.querySelectorAll('details[open]')).toHaveLength(10)
  find('[aria-label="2 คน"]').click()
  expect(localStorage.getItem(countKey)).toBe('2')
  expect(localStorage.getItem('wongpai.game.09')).toBe('existing')
  expect(document.querySelectorAll('details[open]')).toHaveLength(10)
  expect(document.querySelectorAll('details.skip')).toHaveLength(3)
  click('roll')
  expect(get('res').textContent).toMatch(/ที่นั่ง [12] เริ่มก่อน/)
  click('close')
  expect(get('res').hidden).toBe(true)
  click('expand')
  expect(document.querySelectorAll('details[open]')).toHaveLength(0)
  click('print')
  expect(window.print).toHaveBeenCalledOnce()
  find('.back-to-hub button').click()
  expect(go).toHaveBeenCalledWith('hub')
})

it('does not claim an unsaved count', () => {
  const { warn } = open('guide', guide)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('quota')
  })
  find('[aria-label="3 คน"]').click()
  expect(warn).toHaveBeenCalledOnce()
  expect(find('[aria-pressed=true]').textContent).toBe('8')
})

it('explains that count changes apply to the next game in the integrated guide', () => {
  open('guide', guide)
  expect(find('.bar').textContent).toContain('ใช้กับเกมใหม่เท่านั้น')
  expect(find('footer').textContent).not.toContain('คู่มือนี้ใช้แยก')
  expect(find('footer').textContent).toContain('คู่มือนี้ใช้จัดโต๊ะตามจำนวนคน')
})
