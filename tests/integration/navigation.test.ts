// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { start } from '../../src/app/start'
import type { RouteModule } from '../../src/app/types'

const modules = import.meta.glob<RouteModule>([
  '../../src/games/*/index.ts',
  '../../src/hub/index.ts',
  '../../src/guide/index.ts',
])
let stop: () => void

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
}

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  localStorage.clear()
  localStorage.setItem('wongpai.access.v1', JSON.stringify({ version: 1, unlocked: true }))
  document.body.innerHTML = '<div id="app"></div><p id="warning"></p>'
  history.replaceState(null, '', '#/')
  stop = start(document.getElementById('app')!, document.getElementById('warning')!, '', (id) => {
    const path = id === 'hub' || id === 'guide' ? id : 'games/' + id
    return modules['../../src/' + path + '/index.ts']()
  })
})
afterEach(() => {
  stop()
  vi.unstubAllGlobals()
})

const click = (selector: string) => document.querySelector<HTMLElement>(selector)!.click()
const wait = (selector: string) =>
  vi.waitFor(() => expect(document.querySelector(selector)).not.toBeNull(), { interval: 2 })
const navigate = (hash: string) => {
  history.pushState(null, '', hash)
  dispatchEvent(new PopStateEvent('popstate'))
}

test('all ten routes mount repeatedly without accumulating route nodes or active styles', async () => {
  await wait('#hub')
  expect(document.querySelectorAll('.tile')).toHaveLength(10)
  const hubStyles = document.head.querySelectorAll('style').length
  for (let attempt = 0; attempt < 3; attempt++) {
    for (let number = 1; number <= 10; number++) {
      const id = String(number).padStart(2, '0')
      expect(modules['../../src/games/' + id + '/index.ts']).toBeTypeOf('function')
      navigate('#/game/' + id)
      await wait('#app main')
      expect(document.querySelector('#hub')).toBeNull()
      expect(document.querySelector('#warning')?.textContent).toBe('')
      expect(document.querySelectorAll('#app main')).toHaveLength(1)
    }
    navigate('#/guide')
    await wait('#count')
    navigate('#/')
    await wait('#hub')
    expect(document.head.querySelectorAll('style')).toHaveLength(hubStyles)
  }
})

test('the guide changes the next game without changing the active D20 session', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.61)
  await wait('#hub')
  click('#toDice')
  await wait('#poles')
  click('#roll')
  await vi.waitFor(() => expect(document.querySelector('#goal')?.textContent).toContain('13'), {
    interval: 5,
  })
  navigate('#/guide')
  await wait('#count [value="2"]')
  click('#count [value="2"]')
  navigate('#/game/02')
  await wait('#poles')
  expect(document.querySelector('#goal')?.textContent).toBe('+13 หรือ −13')
  expect(document.querySelector('#poles')?.textContent).toContain('เกมนี้ 8 คน')
  navigate('#/game/01')
  await wait('#game1')
  expect(document.querySelector('[data-act=draw]')).toBeNull()
  expect(document.querySelector('#game1')?.textContent).toContain('ต้องมีผู้คุม 1 คน')
  vi.restoreAllMocks()
})
