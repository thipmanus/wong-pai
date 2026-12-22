// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import type { Context } from '../app/types'
import { mount as hub } from './index'
import { mount as cards } from '../games/01'
import { mount as dice } from '../games/02'

// jsdom lacks the native dialog methods. Browser tests cover focus and history.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
}
const stop: AbortController[] = []
function context(n = 8, saved: unknown = null) {
  const controller = new AbortController()
  stop.push(controller)
  const root = document.createElement('div')
  document.body.appendChild(root)
  let route = 'hub',
    locked = false
  const ctx: Context = {
    root,
    n,
    saved,
    signal: controller.signal,
    save(payload, players) {
      ctx.saved = structuredClone(payload)
      if (players) ctx.n = players
      return true
    },
    end() {
      ctx.saved = null
      return true
    },
    go(id) {
      route = id
    },
    active(id) {
      return id === '02'
    },
    setCount() {
      return true
    },
    lock() {
      locked = true
    },
  }
  return { ctx, route: () => route, locked: () => locked }
}
function click(selector: string) {
  const button = document.querySelector(selector)
  if (!button) throw Error('Missing ' + selector)
  button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
}
afterEach(() => {
  stop.splice(0).forEach((s) => s.abort())
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
test('hub preserves both original tiles, resume labels and lock control', () => {
  const { ctx, route, locked } = context()
  hub(ctx)
  expect(document.querySelector('#openCards')?.textContent).toBe('เลือกเกมนี้')
  expect(document.querySelector('#openDice')?.textContent).toBe('กลับเข้าเกม')
  click('#toCards')
  expect(route()).toBe('01')
  click('#toDice')
  expect(route()).toBe('02')
  click('#lock')
  expect(locked()).toBe(true)
})
const act = (action: string) => click('[data-act="' + action + '"]')
test('01 removes private content before leaving and resumes at a safe handoff', () => {
  const { ctx, route } = context(6)
  const page = cards(ctx)
  expect(ctx.root.textContent).toContain('รวมผู้คุม 1 คน เป็น 6 คน')
  act('help')
  expect(document.querySelector('dialog')?.open).toBe(true)
  act('close')
  act('level4')
  act('draw')
  expect(ctx.root.textContent).toContain('เฉพาะผู้คุม')
  page.cover?.()
  expect(ctx.root.textContent).not.toContain('เฉพาะผู้คุม')
  expect(ctx.root.textContent).toContain('ซ่อนโจทย์แล้ว')
  act('unhide')
  act('empty')
  act('ready')
  expect(ctx.root.textContent).toContain('ได้เวลาทายกฎ')
  act('open')
  act('guess1')
  expect(ctx.root.textContent).toContain('ยืนยันคำตอบ')
  page.cover?.()
  expect(ctx.root.textContent).not.toContain('ยืนยันคำตอบ')
  act('lobby')
  expect(route()).toBe('hub')
  const next = context(6, ctx.saved)
  cards(next.ctx)
  expect(next.ctx.root.textContent).toContain('ได้เวลาทายกฎ')
})
test('01 requires a host plus at least two guessers', () => {
  const { ctx } = context(2)
  cards(ctx)
  expect(ctx.root.textContent).toContain('อย่างน้อย 2 คน')
  expect(ctx.root.querySelector('[data-act="draw"]')).toBeNull()
  act('help')
  expect(document.querySelector('dialog')?.open).toBe(true)
})
test('01 failed save keeps setup in place', () => {
  const { ctx } = context()
  ctx.save = () => false
  cards(ctx)
  act('draw')
  expect(ctx.root.textContent).toContain('สุ่มโจทย์ลับ')
  expect(ctx.root.textContent).not.toContain('เฉพาะผู้คุม')
})
test.each([
  [0, 1],
  [0.99999999, 20],
])('02 saves result before animating and restores without rolling: %s', (fraction, expected) => {
  vi.spyOn(Math, 'random').mockReturnValue(fraction)
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const { ctx } = context()
  const page = dice(ctx)
  click('#roll')
  expect(ctx.saved).toBe(expected)
  expect(document.querySelector('#goal')?.textContent).toContain('กำลังทอย')
  page.dispose?.()
  ctx.root.remove()
  const next = context(8, ctx.saved)
  dice(next.ctx)
  const goal = '+' + expected + ' หรือ −' + expected
  expect(document.querySelector('#goal')?.textContent).toBe(goal)
  expect(document.querySelector('#die text[opacity="1"]')?.textContent).toBe(String(expected))
  for (const id of ['jack', 'queen', 'king', 'how']) {
    click('#' + id)
    expect(document.querySelector('dialog')?.open).toBe(true)
    click('#confirm')
  }
  click('#roll')
  click('#cancel')
  expect(document.querySelector('#goal')?.textContent).toBe(goal)
  click('#stopGame')
  click('#confirm')
  expect(next.ctx.saved).toBeNull()
  expect(next.route()).toBe('hub')
})
test('02 retains original target on failed write', () => {
  const { ctx } = context(4, 13)
  ctx.save = () => false
  dice(ctx)
  click('#roll')
  click('#confirm')
  expect(document.querySelector('#goal')?.textContent).toBe('+13 หรือ −13')
})

test.each(['win', 'lost'])(
  '01 wrong twice on a single submit advances one turn before %s',
  (outcome) => {
    // The approved deck order and shuffle put the correct rule at C for this draw.
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const { ctx } = context(3)
    cards(ctx)
    act('inc')
    act('dec')
    act('draw')
    act('hide')
    act('unhide')
    act('redraw')
    act('close')
    act('empty')
    act('ready')
    act('open')
    act('submit')
    expect(ctx.root.textContent).toContain('คนที่ 1 จาก 2')
    act('guess0')
    const confirm = ctx.root.querySelector('[data-act="submit"]')!
    for (let i = 0; i < 2; i++) confirm.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(ctx.root.textContent).toContain('ยังไม่ถูก!')
    expect(ctx.root.textContent).toContain('คนที่ 2 จาก 2')
    act('open')
    act(outcome === 'win' ? 'guess2' : 'guess1')
    act('submit')
    expect(ctx.root.textContent).toContain(outcome === 'win' ? 'คนที่ 2 ทายถูก' : 'ทายครบทุกคนแล้ว')
    act('home')
    expect(ctx.root.textContent).toContain('สุ่มโจทย์ลับ')
  },
)
test('01 keyboard selects difficulty, redraw advances history and end requires confirmation', () => {
  const { ctx } = context()
  cards(ctx)
  ctx.root
    .querySelector('[data-act="level1"]')!
    .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  act('draw')
  act('redraw')
  click('dialog [data-act="draw"]')
  act('end')
  act('close')
  expect(ctx.root.textContent).toContain('เฉพาะผู้คุม')
  act('end')
  act('stop')
  expect(ctx.root.textContent).toContain('จบเกมแล้ว')
  act('home')
  expect(ctx.root.textContent).toContain('ใช้แล้ว 2 จาก 30 ข้อ')
})
test.each([true, false])(
  '02 shows the saved target when the animation ends, reduced motion %s',
  (reduced) => {
    vi.spyOn(Math, 'random').mockReturnValue(0.61)
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }))
    const { ctx, route } = context()
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    try {
      dice(ctx)
      click('#roll')
      vi.advanceTimersByTime(1000)
      expect(document.querySelector('#goal')?.textContent).toBe('+13 หรือ −13')
      expect(document.querySelector('#die text[opacity="1"]')?.textContent).toBe('13')
      click('#lobby')
      expect(route()).toBe('hub')
    } finally {
      vi.useRealTimers()
    }
  },
)
test('ten original game identities, whole-tile navigation, resume and guide links', () => {
  const { ctx, route } = context(6)
  ctx.active = (id) => id === '08'
  hub(ctx)
  const tiles = [...ctx.root.querySelectorAll('.tile')]
  expect(tiles.map((t) => t.querySelector('strong')?.textContent)).toEqual([
    'จับทาง',
    'สองขั้ว',
    'เหลี่ยมจัด',
    'เรียงใจ',
    'แถวแตก',
    'ลากมึงไปด้วย',
    'พวกมึงไม่ใช่พวกกู',
    'สามได้ สี่ปล้น',
    'ใครฝังไว้',
    'เชื่อกูดิ',
  ])
  for (const [i, tile] of tiles.entries()) {
    const art = tile.querySelector('svg')!
    expect(art).toBeTruthy()
    art.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(route()).toBe(String(i + 1).padStart(2, '0'))
    expect(tile.querySelector('.action')?.textContent).toBe(i === 7 ? 'กลับเข้าเกม' : 'เลือกเกมนี้')
  }
  expect(ctx.root.querySelector('#guide')?.textContent).toBe('จัดโต๊ะ · 6 คน')
  click('#guide')
  expect(route()).toBe('guide')
})
