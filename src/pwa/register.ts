function ask(worker: ServiceWorker, message: string) {
  return new Promise<string>((resolve) => {
    const { port1, port2 } = new MessageChannel()
    function finish(status: string) {
      clearTimeout(timer)
      port1.close()
      resolve(status)
    }
    const timer = setTimeout(() => finish('incomplete'), 15000)
    port1.onmessage = (event) => finish(event.data)
    try {
      worker.postMessage(message, [port2])
    } catch {
      finish('incomplete')
    }
  })
}

export function register() {
  const sw = navigator.serviceWorker
  const controller = new AbortController()
  const events = { signal: controller.signal }
  const panel = document.createElement('section')
  panel.setAttribute('aria-live', 'polite')
  panel.id = 'offline'
  const status = document.createElement('p')
  const prompt = document.createElement('div')
  let registration: ServiceWorkerRegistration | undefined
  let applying = false
  panel.append(status)
  let round = 0
  function button(text: string, action: () => void, parent = panel) {
    const button = document.createElement('button')
    button.textContent = text
    button.onclick = action
    parent.append(button)
  }
  function failure() {
    panel.replaceChildren(status)
    status.textContent = 'ยังไม่พร้อมเล่นออฟไลน์'
    if (sw) button('ลองอีกครั้ง', () => connect(true))
  }
  function attach() {
    const hub = document.getElementById('hub')
    if (hub) {
      hub.append(panel)
      offer()
    }
  }
  function offer() {
    const waiting = registration?.waiting
    if (!waiting || !sw.controller || applying) return
    const message = document.createElement('p')
    message.textContent = 'มีรุ่นใหม่พร้อมใช้งาน'
    prompt.replaceChildren(message)
    panel.append(prompt)
    button(
      'อัปเดต',
      async () => {
        if (!panel.isConnected || applying) return
        applying = true
        const hub = document.getElementById('hub')!
        hub.inert = true
        message.textContent = 'กำลังอัปเดต…'
        const result = await ask(waiting, 'update')
        if (result === 'updating') return
        applying = false
        hub.inert = false
        message.textContent = result === 'busy' ? 'ปิดแท็บวงไพ่อื่นก่อนอัปเดต' : 'อัปเดตไม่สำเร็จ ใช้รุ่นเดิมต่อได้'
      },
      prompt,
    )
    button('ไว้ก่อน', () => prompt.remove(), prompt)
  }
  const observer = new MutationObserver(attach)
  observer.observe(document.getElementById('app')!, { childList: true })
  attach()
  async function check(repair = false) {
    const token = ++round
    panel.replaceChildren(status)
    status.textContent = 'กำลังเตรียมออฟไลน์…'
    const active = sw.controller
    if (!active) {
      setTimeout(() => {
        if (round === token) failure()
      }, 15000)
      return
    }
    const result = await ask(active, repair ? 'repair' : 'status')
    if (token !== round) return
    if (result !== 'ready') return failure()
    status.textContent = 'พร้อมเล่นออฟไลน์'
    offer()
  }
  async function connect(repair = false) {
    try {
      const next = await sw.register('./sw.js', { scope: './', updateViaCache: 'none' })
      if (registration !== next) {
        registration = next
        function watch() {
          const installing = next.installing
          installing?.addEventListener(
            'statechange',
            () => {
              if (installing.state === 'installed') offer()
              if (installing.state === 'redundant' && !sw.controller) failure()
            },
            events,
          )
        }
        next.addEventListener('updatefound', watch, events)
        watch()
      }
    } catch {
      if (!sw?.controller) return failure()
    }
    check(repair)
  }
  sw?.addEventListener(
    'controllerchange',
    () => {
      if (applying && panel.isConnected) location.reload()
      else check()
    },
    events,
  )
  connect()
  return () => {
    round++
    observer.disconnect()
    controller.abort()
    panel.remove()
  }
}
