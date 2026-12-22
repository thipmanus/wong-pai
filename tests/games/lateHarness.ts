import { vi, afterEach, beforeEach } from 'vitest'
import { gameContext } from '../../src/storage/context'
import type { RouteModule } from '../../src/app/types'
import { countKey } from '../../src/storage/preferences'

const root = document.createElement('div')
export const get = (id: string) => root.querySelector<HTMLButtonElement>('#' + id)!
export const click = (id: string) => get(id).click()
export const find = (selector: string) => root.querySelector<HTMLElement>(selector)!
export const text = () => root.textContent!
export const dialog = () => find('dialog[open]')?.textContent
let controller: AbortController

beforeEach(() => {
  // jsdom lacks native dialog methods.
  HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close ??= function () {
    this.open = false
  }
  localStorage.clear()
  document.body.replaceChildren(root)
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('print', vi.fn())
})
afterEach(() => {
  controller.abort()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
export function open(id: string, mod: RouteModule, players?: number) {
  controller?.abort()
  controller = new AbortController()
  if (players !== undefined) localStorage.setItem(countKey, String(players))
  const go = vi.fn(),
    warn = vi.fn()
  const ctx = gameContext(
    localStorage,
    id,
    mod,
    { root, signal: controller.signal, go, lock: vi.fn() },
    warn,
  )
  mod.mount(ctx)
  return { ctx, go, warn }
}
