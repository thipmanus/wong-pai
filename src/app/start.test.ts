// @vitest-environment jsdom
import { expect, it, vi, beforeEach, afterEach } from 'vitest'
import { randomBytes, webcrypto, createHash } from 'node:crypto'
import type { Context, RouteModule } from './types'
import { start } from './start'

const root = document.createElement('div')
const warning = document.createElement('div')
const code = '0' + randomBytes(3).readUIntBE(0, 3)
const hash = createHash('sha256').update(code).digest('hex')
const accessKey = 'wongpai.access.v1'
const remember = () =>
  localStorage.setItem(accessKey, JSON.stringify({ version: 1, unlocked: true }))
let stop: (() => void) | undefined
let context: Context
const mount = (ctx: Context) => {
  context = ctx
  root.textContent = 'page ' + location.hash
  return {
    cover: () => {
      root.textContent = 'covered'
    },
  }
}
const load = vi.fn(async (): Promise<RouteModule> => ({ mount }))
function run() {
  stop = start(root, warning, hash, load)
}
function submit(value: string) {
  const input = root.querySelector('input')!
  input.value = value
  root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
  expect(input.value).toBe('')
}
const waitFor = async (text: string) =>
  vi.waitFor(() => expect(root.textContent).toContain(text), { interval: 2 })
beforeEach(() => {
  document.body.replaceChildren(root, warning)
  history.replaceState(null, '', '#/game/02')
  localStorage.clear()
  warning.textContent = ''
  vi.stubGlobal('crypto', webcrypto)
  vi.stubGlobal('scrollTo', vi.fn())
})
afterEach(() => {
  stop?.()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  load.mockClear()
})

it('never mounts a deep link until verified, resumes the destination and relocks synchronously', async () => {
  run()
  expect(load).not.toHaveBeenCalled()
  expect(root.querySelector('input')?.type).toBe('password')
  root.querySelector<HTMLButtonElement>('button[type=button]')!.click()
  expect(root.querySelector('input')?.type).toBe('text')
  submit(code.slice(1))
  await waitFor('รหัสไม่ถูกต้อง ลองอีกครั้ง')
  submit(code)
  await waitFor('page #/game/02')
  expect(load).toHaveBeenCalledTimes(1)
  context.lock()
  expect(root.textContent).toContain('รหัสเข้าเล่น')
  expect(root.textContent).not.toContain('page')
  expect(context.signal.aborted).toBe(true)
})
it('covers hidden content immediately and locks on foreground or external removal', async () => {
  remember()
  run()
  await waitFor('page #/game/02')
  vi.spyOn(document, 'hidden', 'get').mockReturnValueOnce(true).mockReturnValue(false)
  document.dispatchEvent(new Event('visibilitychange'))
  expect(root.textContent).toBe('covered')
  localStorage.removeItem(accessKey)
  document.dispatchEvent(new Event('visibilitychange'))
  expect(root.textContent).toContain('รหัสเข้าเล่น')
  remember()
  window.dispatchEvent(new StorageEvent('storage', { key: accessKey }))
  await waitFor('page #/game/02')
  localStorage.removeItem(accessKey)
  window.dispatchEvent(new StorageEvent('storage', { key: accessKey }))
  expect(root.textContent).toContain('รหัสเข้าเล่น')
})
it('ignores a slow route completion once access is revoked', async () => {
  let release!: (m: RouteModule) => void
  const pending = new Promise<RouteModule>((resolve) => (release = resolve))
  load.mockReturnValueOnce(pending)
  remember()
  run()
  localStorage.removeItem(accessKey)
  window.dispatchEvent(new Event('pageshow'))
  release({ mount })
  await pending
  expect(root.textContent).toContain('รหัสเข้าเล่น')
})
it('closes modal first, navigates to hub second and ignores stale callbacks', async () => {
  remember()
  run()
  await waitFor('page #/game/02')
  const old = context
  const dialog = document.createElement('dialog')
  root.append(dialog)
  dialog.open = true
  dialog.close = () => {
    dialog.open = false
  }
  const back = () => {
    history.replaceState(null, '', '#/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
  back()
  expect(dialog.open).toBe(false)
  expect(location.hash).toBe('#/game/02')
  back()
  await vi.waitFor(() => expect(root.textContent).toBe('page #/'), { interval: 2 })
  expect(old.signal.aborted).toBe(true)
  old.go('02')
  expect(location.hash).toBe('#/')
  context.go('guide')
  await waitFor('page #/guide')
  expect(localStorage.getItem('wongpai.last.v1')).toBe('guide')
})
it('resumes a safe route from root and refreshes stale sessions', async () => {
  history.replaceState(null, '', location.pathname)
  localStorage.setItem('wongpai.last.v1', '01')
  remember()
  run()
  await waitFor('page #/game/01')
  const old = context
  window.dispatchEvent(new StorageEvent('storage', { key: 'wongpai.game.01' }))
  expect(old.signal.aborted).toBe(true)
  await waitFor('page #/game/01')
})
it('offers retry on unavailable chunks and preserves storage', async () => {
  remember()
  load.mockRejectedValueOnce(new Error('network'))
  run()
  await waitFor('ลองอีกครั้ง')
  root.querySelector('button')!.click()
  await waitFor('page #/game/02')
})
it('recovers one corrupt game only on explicit confirmation', async () => {
  remember()
  const key = 'wongpai.game.02'
  localStorage.setItem(key, 'corrupt')
  localStorage.setItem('wongpai.game.03', 'other')
  run()
  await waitFor('ล้างเฉพาะเกมนี้')
  const reset = Array.from(root.querySelectorAll('button')).find(
    (b) => b.textContent === 'ล้างเฉพาะเกมนี้',
  )!
  reset.click()
  expect(localStorage.getItem(key)).toBe('corrupt')
  const cancel = Array.from(root.querySelectorAll('button')).find((b) => b.textContent === 'ยกเลิก')!
  cancel.click()
  expect(localStorage.getItem(key)).toBe('corrupt')
  reset.click()
  const confirm = Array.from(root.querySelectorAll('button')).find(
    (b) => b.textContent === 'ยืนยันล้าง',
  )!
  confirm.click()
  await waitFor('page #/game/02')
  expect(JSON.parse(localStorage.getItem(key)!).payload).toBe(null)
  expect(localStorage.getItem('wongpai.game.03')).toBe('other')
})
it('allows a private in-memory session after successful verification if storage is unavailable', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw Error('blocked')
  })
  run()
  submit(code)
  await waitFor('page #/game/02')
  expect(warning.textContent).toContain('ชั่วคราว')
  expect(context.setCount(3)).toBe(true)
  context.go('hub')
  await waitFor('page #/')
  expect(context.n).toBe(3)
  context.lock()
  expect(root.textContent).toContain('รหัสเข้าเล่น')
})
it('reports removal errors and stays locked even with a remembered session', async () => {
  remember()
  run()
  await waitFor('page #/game/02')
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
    throw Error('blocked')
  })
  context.lock()
  expect(warning.textContent).toContain('เฉพาะแท็บนี้')
  window.dispatchEvent(new Event('pageshow'))
  expect(root.textContent).toContain('รหัสเข้าเล่น')
})
