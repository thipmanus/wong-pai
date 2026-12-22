import { gameNames } from '../shared/setup'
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
  for (const [i, name] of gameNames.entries()) {
    const id = String(i + 1).padStart(2, '0')
    const suffix = ['Cards', 'Dice'][i] ?? id
    const tile = el('to' + suffix)
    tile.querySelector('strong')!.textContent = name
    el('open' + suffix).textContent = ctx.active(id) ? 'กลับเข้าเกม' : 'เลือกเกมนี้'
    tile.onclick = () => ctx.go(id)
  }
  el('guide').textContent = 'จัดโต๊ะ · ' + ctx.n + ' คน'
  el('guide').onclick = () => ctx.go('guide')
  el('lock').onclick = () => ctx.lock()
  return {}
}
