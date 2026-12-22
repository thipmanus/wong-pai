import { style } from '../../app/style'
import type { Context, Page } from '../../app/types'
import { backButton, refreshCount } from '../../shared/view'
import html from './view.html?raw'
import css from './view.css?inline'
import { begin, seq, total, valid, type Game } from './order'
import prompts from './data/topics.json'
export { valid, migrate, legacyKey } from './order'
const format = (n: number) => n.toLocaleString('en-US')
export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  backButton(ctx)
  const $ = (id: string) => ctx.root.querySelector<HTMLElement>('#' + id)!

  let state: Game | null = valid(ctx.saved) ? ctx.saved : null
  function commit(next: Game) {
    if (ctx.save(next)) state = next
  }
  if (!state && !ctx.ended) commit(begin())
  function paint() {
    const live = !!state,
      done = state?.pos === total - 1
    $('end').hidden = !live
    $('scale').hidden = $('progress').hidden = !live
    $('next').hidden = done
    $('nextLabel').textContent = live ? 'สุ่มสถานการณ์ถัดไป' : 'เริ่มเกมใหม่'
    if (state) {
      const { category: g, topic: t, min: a, max: b } = prompts[state.order[state.pos]]
      $('cat').textContent = g
      $('topic').textContent = t
      $('topic').classList.toggle('wide', t.length > 38)
      $('low').textContent = a
      $('high').textContent = b
      $('number').innerHTML = 'ข้อที่ <b>' + format(state.pos + 1) + '</b> / 1,000'
      $('rest').textContent = 'เหลือ ' + format(total - state.pos - 1) + ' ข้อ'
      $('foot').textContent = done
        ? 'ครบ 1,000 ข้อแล้ว กดจบเกมเพื่อเริ่มชุดใหม่'
        : 'โจทย์ที่ออกแล้วจะไม่ซ้ำจนกว่าจะจบเกม'
    } else {
      $('cat').textContent = '1,000 สถานการณ์'
      $('topic').classList.remove('wide')
      $('topic').textContent = 'พร้อมเล่นอีกเกมไหม?'
      $('foot').textContent = 'เริ่มเกมใหม่เพื่อสุ่มจากทุกสถานการณ์อีกครั้ง'
    }
  }

  let pending = false
  function draw(event: MouseEvent) {
    if (pending || event.detail > 1 || (state && state.pos === total - 1)) return
    pending = true
    queueMicrotask(() => {
      pending = false
    })
    const previous = state
    commit(state ? { ...state, pos: state.pos + 1 } : begin())
    if (previous === state) return
    paint()
    const el = $('change')
    el.classList.remove('appear')
    void el.offsetWidth
    el.classList.add('appear')
  }
  $('points').innerHTML =
    '<g>' +
    seq(13)
      .map(
        (i) =>
          '<circle cx="' +
          (20 + 25 * i) +
          '" cy="16" r="' +
          (i === 0 || i === 12 ? 9 : 3.7) +
          '"/>',
      )
      .join('') +
    '</g>'
  $('corners').innerHTML =
    '<svg class="corner" viewBox="0 0 44 44" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 40V19A18 18 0 0 1 19 1H40M1 28Q26 26 28 1"/><path fill="currentColor" d="M11 14l3-4 3 4-3 4z"/></svg>'.repeat(
      4,
    )
  $('next').onclick = draw
  const modal = $('confirmEnd') as HTMLDialogElement
  $('end').onclick = () => {
    $('message').textContent =
      (state ? 'ใช้ไปแล้ว ' + format(state.pos + 1) + ' จาก 1,000 ข้อ ' : '') +
      'หากยืนยัน ประวัติเกมนี้จะถูกล้าง และเกมใหม่อาจเจอโจทย์เดิมได้'
    modal.showModal()
  }
  $('back').onclick = () => modal.close()

  $('reallyEnd').onclick = () => {
    if (!modal.open || !ctx.end()) return
    state = null
    refreshCount(ctx)
    modal.close()
    paint()
  }
  paint()
  return {}
}
