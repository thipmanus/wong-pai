// @vitest-environment jsdom
import { test, expect } from 'vitest'
import { game, click, button } from '../../../tests/integration/test-table'
import { mount } from './index'
import { type Game } from './order'
import topics from './data/topics.json'
test('1,000 topics per game, exact MIN/MAX, resume, cancel end, exhaust and restart', async () => {
  for (let n = 0; n < 3; n++) {
    let ctx = game(mount, 8)
    const seen = new Set<string>()
    for (let i = 0; i < 1000; i++) {
      const state = ctx.saved as Game
      if (i % 101 === 0 || i === 999) {
        const current = button('#topic').textContent
        ctx = game(mount, 8, ctx.saved)
        click('#end')
        click('#back')
        expect(button('#topic').textContent).toBe(current)
      }
      const expected = topics[state.order[i]]
      expect(button('#topic').textContent).toBe(expected.topic)
      expect(button('#low').textContent).toBe(expected.min)
      expect(button('#high').textContent).toBe(expected.max)
      seen.add(expected.topic)
      if (i < 999) {
        click('#next')
        await Promise.resolve()
      }
    }
    expect(seen.size).toBe(1000)
    expect(button('#next').hidden).toBe(true)
    click('#end')
    click('#reallyEnd')
    expect(ctx.saved).toBeNull()
    expect(button('#next').hidden).toBe(false)
    click('#next')
    expect(ctx.saved).toMatchObject({ pos: 0 })
  }
}, 20000)
test('duplicate submit advances once, failed writes leave the topic untouched', async () => {
  const ctx = game(mount, 5)
  click('#next')
  click('#next')
  expect(ctx.saved).toMatchObject({ pos: 1 })
  const stable = button('#topic').textContent
  await Promise.resolve()
  ctx.save = () => false
  click('#next')
  expect(button('#topic').textContent).toBe(stable)
})
test('ended game waits for start even after reload', () => {
  const ctx = game(mount, 4, null, { ended: true })
  expect(ctx.saved).toBeNull()
  expect(button('#nextLabel').textContent).toBe('เริ่มเกมใหม่')
})
