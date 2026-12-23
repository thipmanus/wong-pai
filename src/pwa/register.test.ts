// @vitest-environment jsdom
import { it, expect, beforeEach, afterEach, vi } from 'vitest'
import { register } from './register'
import { MessageChannel } from 'node:worker_threads'

let dispose: () => void
const app = document.createElement('div')
app.id = 'app'
const hub = () => {
  app.innerHTML = '<main id="hub"></main>'
}
let state = 'ready'
const requests: string[] = []
const worker = {
  postMessage: (request: string, [port]: MessagePort[]) => {
    requests.push(request)
    port.postMessage(state)
  },
}
const registration = Object.assign(new EventTarget(), {
  waiting: null as typeof worker | null,
  installing: null as (EventTarget & { state: string }) | null,
  update: vi.fn(async () => {}),
})
const container = Object.assign(new EventTarget(), {
  controller: worker as typeof worker | null,
  register: vi.fn(async () => registration),
})
const status = (text: string) =>
  vi.waitFor(() => expect(app.textContent).toContain(text), { interval: 5 })
function click(text: string) {
  const button = Array.from(app.querySelectorAll('button')).find((b) => b.textContent === text)
  expect(button).toBeDefined()
  button?.click()
}
beforeEach(() => {
  document.body.replaceChildren(app)
  app.innerHTML = '<main id="access"></main>'
  vi.stubGlobal('MessageChannel', MessageChannel)
  Object.defineProperty(navigator, 'serviceWorker', { value: container, configurable: true })
  requests.length = 0
  state = 'ready'
  registration.waiting = null
  registration.installing = null
  container.controller = worker
})
afterEach(() => {
  dispose?.()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

it('announces verified readiness on Hub only after control, and repairs on demand', async () => {
  container.controller = null
  dispose = register()
  await vi.waitFor(() => expect(container.register).toHaveBeenCalled())
  expect(app.textContent).toBe('')
  hub()
  await status('เตรียม')
  expect(requests).toEqual([])
  state = 'incomplete'
  container.controller = worker
  container.dispatchEvent(new Event('controllerchange'))
  await status('ลองอีกครั้ง')
  expect(requests).toContain('status')
  state = 'ready'
  click('ลองอีกครั้ง')
  await status('พร้อมเล่นออฟไลน์')
  expect(requests).toContain('repair')
})
it('offers retry on registration failure', async () => {
  container.controller = null
  container.register.mockRejectedValueOnce(Error('offline'))
  hub()
  dispose = register()
  await status('ลองอีกครั้ง')
  container.controller = worker
  click('ลองอีกครั้ง')
  await status('พร้อมเล่นออฟไลน์')
})
it('defers updates during play and handles another active tab without discarding the old build', async () => {
  hub()
  dispose = register()
  await status('พร้อมเล่นออฟไลน์')
  app.innerHTML = '<main id="game1"></main>'
  registration.installing = Object.assign(new EventTarget(), { state: 'installing' })
  registration.dispatchEvent(new Event('updatefound'))
  registration.waiting = worker
  registration.installing.state = 'installed'
  registration.installing.dispatchEvent(new Event('statechange'))
  expect(app.textContent).toBe('')
  expect(requests).not.toContain('update')
  hub()
  await status('ไว้ก่อน')
  click('ไว้ก่อน')
  expect(app.textContent).not.toContain('ไว้ก่อน')
  expect(requests).not.toContain('update')
  hub()
  await status('อัปเดต')
  state = 'busy'
  click('อัปเดต')
  await status('ปิดแท็บ')
  expect(requests).toContain('update')
  state = 'incomplete'
  click('อัปเดต')
  await status('ใช้รุ่นเดิม')
})
