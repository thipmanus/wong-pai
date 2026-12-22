import { afterEach } from 'vitest'
import type { Context, RouteModule } from '../../src/app/types'
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
}
const stop: AbortController[] = []
export function game(
  mount: RouteModule['mount'],
  n: number,
  saved: unknown = null,
  overrides: Partial<Context> = {},
) {
  const controller = new AbortController()
  stop.push(controller)
  const root = document.createElement('div')
  document.body.replaceChildren(root)
  const ctx: Context = {
    root,
    n,
    saved,
    guideN: n,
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
    go() {},
    active() {
      return false
    },
    setCount() {
      return true
    },
    lock() {},
    ...overrides,
  }
  mount(ctx)
  return ctx
}
export const button = (selector: string) => document.querySelector<HTMLButtonElement>(selector)!
export const click = (selector: string) => button(selector).click()
afterEach(() => {
  stop.splice(0).forEach((s) => s.abort())
  document.body.replaceChildren()
})
