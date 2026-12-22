import type { Page, RouteModule } from './types'
import { access, accessKey } from '../access/access'
import { showLock } from '../access/lock'
import { gameContext } from '../storage/context'
import { recover } from './recovery'
import { keyFor, reset, type Store } from '../storage/game'
import { countKey } from '../storage/preferences'
import { route, url } from './routes'
import { style } from './style'

const lastKey = 'wongpai.last.v1'

export function start(
  root: HTMLElement,
  warning: HTMLElement,
  digest: string,
  load: (id: string) => Promise<RouteModule>,
  shell = '',
) {
  const gate = access(digest)
  let memory: Store | undefined
  function storage() {
    if (memory) return memory
    try {
      localStorage.getItem(lastKey)
      return localStorage
    } catch {
      const values = new Map<string, string>()
      memory = {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
        removeItem: (key) => values.delete(key),
      }
      return memory
    }
  }
  const listeners = new AbortController()
  const events = { signal: listeners.signal }
  let controller = new AbortController()
  let page: Page | undefined
  let current: string | undefined
  function cover() {
    root.querySelectorAll('dialog[open]').forEach((dialog) => (dialog as HTMLDialogElement).close())
    page?.cover?.()
  }
  function clear() {
    cover()
    page?.dispose?.()
    page = undefined
    controller.abort()
    root.replaceChildren()
    window.scrollTo(0, 0)
  }
  function warn(message: string) {
    warning.textContent = message
  }
  function locked() {
    current = undefined
    clear()
    controller = new AbortController()
    const signal = controller.signal
    style({ signal }, shell)
    showLock(root, signal, gate, (temporary) => {
      warn(temporary ? 'ต้องใส่รหัสอีกครั้งเมื่อเปิดใหม่' : '')
      openDestination()
    })
  }
  function lock() {
    const removed = gate.lock()
    locked()
    warn(removed ? '' : 'ยังลบสถานะปลดล็อกที่จำไว้ไม่ได้ ล็อกเฉพาะแท็บนี้')
  }
  function openDestination() {
    if (!gate.allowed()) return locked()
    const last = storage().getItem(lastKey)
    const id = route(location.hash, last)
    history.replaceState(null, '', url('hub'))
    go(id)
  }
  function go(id: string) {
    if (!gate.allowed()) return locked()
    const next = url(id)
    if (next !== location.hash) {
      if (id === 'hub') history.replaceState(null, '', next)
      else history.pushState(null, '', next)
    }
    render()
  }
  async function render() {
    if (!gate.allowed()) return locked()
    clear()
    controller = new AbortController()
    const signal = controller.signal
    const id = route(location.hash, null)
    current = id
    const store = storage()
    if (memory) warn('เล่นชั่วคราว ข้อมูลจะหายและต้องใส่รหัสอีกครั้งเมื่อเปิดใหม่')
    function failure(resetGame?: () => void) {
      if (signal.aborted) return
      style({ signal }, shell)
      recover(root, render, () => go('hub'), resetGame)
    }
    let module
    try {
      module = await load(id)
    } catch {
      return failure()
    }
    if (signal.aborted) return
    if (!gate.allowed()) return locked()
    let saved: string | null
    let ctx
    try {
      saved = store.getItem(keyFor(id))
      ctx = gameContext(
        store,
        id,
        module,
        {
          root,
          signal,
          go: (next) => {
            if (!signal.aborted) go(next)
          },
          lock: () => {
            if (!signal.aborted) lock()
          },
        },
        warn,
      )
    } catch {
      return failure(() => {
        if (signal.aborted || !gate.allowed()) return
        try {
          reset(store, id, saved)
          render()
        } catch {
          warn('ล้างไม่ได้ ลองเปิดเกมอีกครั้ง')
        }
      })
    }
    page = module.mount(ctx)
    try {
      store.setItem(lastKey, id)
    } catch {
      warn('บันทึกหน้าล่าสุดไม่ได้')
    }
  }
  function recheck() {
    if (!gate.allowed()) {
      if (current) locked()
    } else if (!current) openDestination()
  }
  window.addEventListener(
    'popstate',
    () => {
      if (!gate.allowed()) return locked()
      const dialog = root.querySelector<HTMLDialogElement>('dialog[open]')
      if (current && dialog) {
        dialog.close()
        history.pushState(null, '', url(current))
      } else render()
    },
    events,
  )
  window.addEventListener(
    'storage',
    (event) => {
      const key = event.key
      if (key === null || key === accessKey) {
        gate.cancel()
        if (!gate.allowed()) return locked()
        return recheck()
      }
      if (!current) return
      if (
        key === keyFor(current) ||
        ((current === 'hub' || current === 'guide') &&
          (key === countKey || key.startsWith(keyFor(''))))
      )
        render()
    },
    events,
  )
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) cover()
      else recheck()
    },
    events,
  )
  window.addEventListener('pagehide', cover, events)
  window.addEventListener('pageshow', recheck, events)
  openDestination()
  return () => {
    listeners.abort()
    gate.cancel()
    clear()
  }
}
