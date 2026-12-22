import type { Context, Page } from '../app/types'
import { style } from '../app/style'
import { backButton } from '../shared/view'
import css from './style.css?inline'
import html from './view.html?raw'
import { seat, setup } from '../shared/setup'
export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  backButton(ctx)
  const $ = (id: string) => ctx.root.querySelector<HTMLElement>('#' + id)!
  const picks = [
    'สองขั้ว · ลากมึงไปด้วย',
    'จับทาง · สองขั้ว · สามได้ สี่ปล้น',
    'เหลี่ยมจัด · แถวแตก · ใครฝังไว้',
    'เหลี่ยมจัด · สามได้ สี่ปล้น · เชื่อกูดิ',
    'เรียงใจ · ใครฝังไว้ · เชื่อกูดิ',
    'จับทาง · แถวแตก · พวกมึงไม่ใช่พวกกู',
    'เล่นได้ครบทั้ง 10 เกม',
  ]

  const list = () => [...ctx.root.querySelectorAll<HTMLDetailsElement>('#games details')]
  function label() {
    $('expand').textContent = list().every((d) => d.open) ? 'ย่อทั้งหมด' : 'เปิดทั้งหมด'
  }
  function render(n: number) {
    const open = list().map((d) => d.open)

    $('res').hidden = true
    for (const b of $('count').querySelectorAll('button'))
      b.setAttribute('aria-pressed', String(+b.value === n))
    $('picks').innerHTML =
      '<b>วง ' + n + ' คน' + (n < 8 ? ' · เกมแนะนำ' : '') + '</b><p>' + picks[n - 2] + '</p>'
    $('games').innerHTML = setup(n)
      .map(
        ({ status: state, summary: short, math: amount, tips: body, name }, i) =>
          '<details class="' +
          state +
          '" ' +
          (open[i] ? 'open' : '') +
          '><summary><div class="row"><div class="title"><span class="num">' +
          String(i + 1).padStart(2, '0') +
          '</span>' +
          name +
          '</div><span class="badge">' +
          { base: 'ใช้กฎเดิม', tune: 'ปรับวง', skip: 'แนะนำให้ข้าม' }[state] +
          '</span></div><div class="short"><span>' +
          short +
          '</span></div></summary><div class="more"><div class="strip">' +
          amount +
          '</div>' +
          body.map((t) => '<p>' + t + '</p>').join('') +
          '</div></details>',
      )
      .join('')
    for (const d of list()) d.ontoggle = label
    label()
  }
  for (let i = 2; i <= 8; i++) {
    const b = document.createElement('button')
    b.textContent = String(i)
    b.value = String(i)
    b.setAttribute('aria-label', i + ' คน')
    b.onclick = () => {
      if (!ctx.setCount(i)) return
      render(i)
      window.scrollTo(0, 0)
    }
    $('count').append(b)
  }
  $('roll').onclick = () => {
    $('res').innerHTML =
      '<div class="result"><div><b>ที่นั่ง ' +
      seat(ctx.n) +
      ' เริ่มก่อน</b><br>คนถือมือถือเป็น 1 นับตามเข็มนาฬิกา</div><button aria-label="ปิดผลสุ่ม" id="close">×</button></div>'
    $('res').hidden = false
    $('close').onclick = () => {
      $('res').hidden = true
    }
  }
  $('expand').onclick = () => {
    const val = !list().every((d) => d.open)
    list().forEach((d) => (d.open = val))
    label()
  }
  $('print').onclick = () => {
    list().forEach((d) => (d.open = false))
    window.print()
  }
  render(ctx.n)

  return {}
}
