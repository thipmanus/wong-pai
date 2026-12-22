import { style } from '../app/style'
import type { Context, Page } from '../app/types'
import css from './wongpai.css?inline'
import html from './view.html?raw'
import { def, group, svg, fan } from './art'
import { frame } from '../games/02/die'

export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  const el = (id: string) => ctx.root.querySelector<HTMLElement>('#' + id)!
  el('hand').innerHTML = svg(300, 270, def + group(-50, 141, fan(0)))
  el('poly').innerHTML = '<svg viewBox="-123 -128 246 256">' + frame(20) + '</svg>'
  for (const [id, suffix] of [
    ['01', 'Cards'],
    ['02', 'Dice'],
  ]) {
    el('open' + suffix).textContent = ctx.active(id) ? 'กลับเข้าเกม' : 'เลือกเกมนี้'
    el('to' + suffix).onclick = () => ctx.go(id)
  }
  el('hub').insertAdjacentHTML('beforeend', '<button id="lock">ล็อกแอป</button>')
  el('lock').onclick = () => ctx.lock()
  return {}
}
