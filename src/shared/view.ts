import { style } from '../app/style'
import type { Context } from '../app/types'

export function backButton(ctx: Context) {
  style(
    ctx,
    `
 .back-to-hub{display:flex;align-items:center;gap:12px;width:min(100%,506px);margin:auto;padding:max(6px,env(safe-area-inset-top)) 18px 0}
 .back-to-hub button{cursor:pointer;flex:none;font:inherit;font-weight:700;font-size:.94rem;min-height:44px;border:1px solid currentColor;border-radius:14px;background:transparent;color:inherit;padding:6px 13px}
 .back-to-hub button:focus-visible{outline:3px solid currentColor;outline-offset:2px}
 @media print{.back-to-hub{display:none}}`,
  )
  const nav = document.createElement('nav')
  nav.className = 'back-to-hub'
  const button = document.createElement('button')
  button.textContent = 'เลือกเกม'
  button.onclick = () => ctx.go('hub')
  nav.append(button)
  ctx.root.prepend(nav)
  refreshCount(ctx)
}

export function refreshCount(ctx: Context) {
  const nav = ctx.root.querySelector('.back-to-hub')!
  nav.querySelector('small')?.remove()
  if (ctx.guideN !== undefined && ctx.n !== ctx.guideN) {
    const count = document.createElement('small')
    count.textContent = 'เกมนี้ ' + ctx.n + ' คน'
    nav.append(count)
  }
}

export function sheet(panel: HTMLDialogElement) {
  const $ = (id: string) => panel.querySelector<HTMLElement>('#' + id)!
  function show(title: string, body: string) {
    $('title').textContent = title
    $('body').innerHTML = body
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
  }
  $('close').onclick = () => panel.close()
  panel.onclick = (e) => {
    if (e.target === panel) {
      const r = panel.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        panel.close()
    }
  }
  return show
}
