import type { Context, Page } from '../../app/types'
import { style } from '../../app/style'
import { backButton, refreshCount } from '../../shared/view'
import css from './style.css?inline'
import html from './view.html?raw'
import { seat as drawSeat, setup } from '../../shared/setup'

// A negative seat preserves the last result when the user returns from the end screen.
export const legacyKey = 'wongpai.bluff.v1'
export function valid(value: unknown, players: number): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value !== 0 &&
    Math.abs(value) <= players
  )
}
export function migrate(raw: string) {
  if (raw === '0') return null
  if (!/^-?[1-8]$/.test(raw)) throw Error('Invalid starting seat')
  return { players: 8, payload: Number(raw) }
}
export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  backButton(ctx)
  const $ = (id: string) => ctx.root.querySelector<HTMLElement>('#' + id)!

  const dlg = ctx.root.querySelector<HTMLDialogElement>('#sheet')!
  const paths: Record<string, string> = {
    book: 'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 0-5-2-10 0zM12 6v14',
    eye: 'M1.5 12q10.5-16 21 0-10.5 16-21 0z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    swap: 'M4 11a8 8 0 0 1 14-4l2 2m0-5v5h-5M20 13a8 8 0 0 1-14 4l-2-2m0 5v-5h5',
    x: 'M6 6l12 12M6 18 18 6',
    dice: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3zM7.5 7.5h.4M7.5 16.5h.4M16.5 16.5h.4M16.5 7.5h.4M12 12h.4',
    flag: 'M5 21V4c5-5 9 4 16-1v11c-7 5-11-5-16 0',
    cards: 'M10 3h10v15H10zM7 6 2 8l4 13 9-1',
    talk: 'M3 4h18v13H9l-6 4zM7 10h.3m4.6 0h.3m4.6 0h.3',
    check: 'M3 12l6 6L21 5',
    user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
  }
  function icon(k: string) {
    return (
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      (k === 'dice' ? 2.5 : 1.9) +
      '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      paths[k] +
      '"/></svg>'
    )
  }
  ctx.root
    .querySelectorAll<HTMLButtonElement>('[data-icon]')
    .forEach((s) => (s.outerHTML = icon(s.dataset.icon!)))
  const logo =
    '<svg viewBox="0 0 70 66" aria-hidden="true"><g transform="rotate(-10 35 32)" stroke="#1c102c" stroke-width="2.6" stroke-linejoin="round"><path fill="#fb8199" d="M9 32 5 7l20 10q10-4 20 0L65 7l-4 25q4 24-26 28Q5 55 9 32Z"/><path fill="#ffcc55" d="M10 31 5 7l20 10 10 21 10-21L65 7l-5 24-25 24Z"/><path fill="#fff1cc" d="M9 30q17 1 26 14 9-13 26-14-4 22-26 30Q13 52 9 30Z"/><path fill="#291836" d="M8 22q15-2 27 9 14-11 27-9-1 22-22 16l-5 5-5-5Q10 44 8 22Z"/><path fill="#fff3ce" stroke="none" d="M14 27l15 5Q20 38 14 27M56 27 41 32q9 6 15-5"/><path d="M30 42h10l-5 5Z" fill="#291836"/><path fill="none" stroke-linecap="round" d="M30 49q7 6 14-2"/></g><path fill="#ffdf7f" d="m50 0 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>'
  $('logo').insertAdjacentHTML('afterbegin', logo)
  const symbols = [
    'M34 55C8 35 3 28 6 18 8 5 25 1 34 15 43 1 60 5 62 18 65 28 60 35 34 55Z',
    'M34 2C29 11 4 23 5 37 6 53 24 52 31 43L26 58H42L37 43C44 52 62 53 63 37 64 23 39 11 34 2Z',
    'M34 2 61 30 34 58 7 30Z',
    'M34 3C21 3 15 18 23 26 2 19-2 50 16 51Q27 52 31 43L26 58H42L37 43Q41 52 52 51C70 50 66 19 45 26 53 18 47 3 34 3Z',
  ]
  const labels = ['โพแดง', 'โพดำ', 'ข้าวหลามตัด', 'ดอกจิก']
  const face = [
    '<path d="M17 24q5-7 10 0" fill="none" stroke="#361c38" stroke-width="3" stroke-linecap="round"/><ellipse cx="43" cy="23" rx="5.4" ry="7.5" fill="#fff9e5"/><circle cx="41" cy="24" r="3"/><path d="M25 31q9 3 17-1-4 17-17 1"/><path d="M30 36q4-3 8 0-4 5-8 0" fill="#ff9dad"/>',
    '<path d="M16 26 32 31Q20 41 16 26M52 26 36 31q12 10 16-5" fill="#fff3cf"/><path d="M26 39q9 2 16-3" stroke="#ffdc87" stroke-width="2" fill="none" stroke-linecap="round"/>',
    '<g fill="#fff8d7"><ellipse cx="27" cy="27" rx="6" ry="8"/><ellipse cx="41" cy="27" rx="6" ry="8"/></g><circle cx="30" cy="28" r="3.3"/><circle cx="44" cy="28" r="3.3"/><ellipse cx="34" cy="40" rx="3" ry="4"/>',
    '<path d="M12 27h44l-4 11q-10 7-15-1l-3-6-3 6q-6 8-15 1Z" fill="#88e7c8"/><path d="m19 36 5-6m16 6 5-6" stroke="#fff" stroke-width="2"/><path d="M30 42q6 6 12-1" stroke="#fff3cc" fill="none" stroke-width="2" stroke-linecap="round"/>',
  ]
  function card(i: number, art = true) {
    const c = i % 2 ? '#30223d' : '#df3e56',
      pip = '<path d="' + symbols[i] + '" transform="translate(5 6) scale(.19)" fill="' + c + '"/>'
    return (
      '<svg aria-hidden="true" viewBox="0 0 80 105"><rect x="1" y="1" width="78" height="103" rx="9" fill="#fff4d8" stroke="#281532" stroke-width="2"/><rect x="4" y="4" width="72" height="97" rx="6" stroke="#d5ae77" fill="none"/>' +
      pip +
      '<g transform="rotate(180 40 52.5)">' +
      pip +
      '</g><g transform="translate(6 22)" fill="#26152f"><path d="' +
      symbols[i] +
      '" fill="' +
      c +
      '" stroke="#311b34" stroke-linejoin="round" stroke-width="1.7"/>' +
      (art ? face[i] : '') +
      '</g><path fill="#db9735" d="m62 14 2 5 5 2-5 2-2 5-2-5-5-2 5-2zM17 76l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></svg>'
    )
  }
  $('cards').innerHTML = labels
    .map((n, i) => '<div class="card">' + card(i) + n + '</div>')
    .join('')
  $('trap').innerHTML =
    '<svg viewBox="0 0 90 93" aria-hidden="true">' +
    [-18, 0, 18]
      .map(
        (r) =>
          '<g transform="rotate(' +
          r +
          ' 45 83) translate(17 6) scale(.7)">' +
          card(0, false).replace('viewBox', 'width="80" height="105" viewBox') +
          '</g>',
      )
      .join('') +
    '</svg>'
  const last = valid(ctx.saved, ctx.n) ? ctx.saved : 0
  let seat = Math.abs(last),
    ended = last < 0
  function show(title: string, body: string) {
    dlg.innerHTML =
      '<div class="head"><h2 id="title">' +
      title +
      '</h2><button class="close" aria-label="ปิด" data-action="dismiss">' +
      icon('x') +
      '</button></div>' +
      body
    if (!dlg.open) dlg.showModal()
    dlg.scrollTop = 0
  }
  function dismiss() {
    dlg.close()
  }
  dlg.onclick = (e) => {
    if (e.target === dlg) {
      const r = dlg.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dismiss()
    }
  }
  function btn(label: string, fn: keyof typeof actions, i = '', style = 'primary') {
    return (
      '<button class="' +
      style +
      '" data-action="' +
      fn +
      '">' +
      (i ? icon(i) : '') +
      label +
      '</button>'
    )
  }
  function draw() {
    const restart = btn('เริ่มเกมใหม่', 'restart', 'swap')
    $('actions').innerHTML = ended
      ? '<div class="end">' +
        logo +
        '<h2>จบเกมแล้ว</h2><p>แพ้คนเดียว ที่เหลือชนะทั้งวง</p></div>' +
        restart +
        btn('กลับไปเล่นต่อ', 'resume', '', 'muted')
      : seat
        ? btn('คนเริ่มเกม · ที่นั่ง ' + seat, 'current', 'user', 'ghost') +
          '<div class="bar">' +
          restart +
          btn('จบเกม', 'finish', 'flag', 'muted') +
          '</div>'
        : btn('สุ่มคนเริ่มเกม', 'pick', 'dice') +
          '<div class="tip">คนถือมือถือเป็นคนที่ 1 นับตามเข็มนาฬิกา</div>'
    ctx.root
      .querySelectorAll<HTMLButtonElement>('.board,.warning')
      .forEach((el) => (el.hidden = ended))
    ctx.root.querySelector('.intro b')!.textContent = ctx.n + ' คน'
    refreshCount(ctx)
  }
  function pick(players = ctx.n) {
    const result = drawSeat(players)
    if (!ctx.save(result, players)) return
    seat = result
    ended = false
    draw()
    current()
  }
  function current() {
    const seats = Array.from({ length: ctx.n }, (_, j) => {
      const a = (j * 2 * Math.PI) / ctx.n
      return (
        '<div aria-hidden="true" class="seat ' +
        (seat === j + 1 ? 'on' : '') +
        '" style="--x:' +
        (50 - 42 * Math.sin(a)) +
        '%;--y:' +
        (50 + 42 * Math.cos(a)) +
        '%">' +
        (j + 1) +
        '</div>'
      )
    }).join('')
    show(
      'ใครเริ่มก่อน?',
      '<p class="center">คนถือมือถือเป็นคนที่ 1<br>นับตามเข็มนาฬิกาไปรอบวง</p><div class="wheel">' +
        seats +
        '<div class="result" aria-live="polite">ที่นั่ง<strong>' +
        seat +
        '</strong>เริ่มก่อน</div></div>' +
        btn('เริ่มเล่น', 'dismiss', 'check') +
        btn('สุ่มอีกครั้ง', 'pick', 'dice', 'muted'),
    )
  }
  function item(i: string, heading: string, copy: string, color = 'gold') {
    return (
      '<div class="item"><div class="icon ' +
      color +
      '">' +
      icon(i) +
      '</div><div><h3 class="' +
      color +
      '">' +
      heading +
      '</h3><p>' +
      copy +
      '</p></div></div>'
    )
  }
  function rules() {
    show(
      'วิธีเล่น',
      item(
        'cards',
        'เตรียมไพ่',
        'เอา K ทั้ง 4 ใบและโจ๊กเกอร์ออก สับไพ่ 48 ใบ แจกคนละ 6 ใบ ดูเฉพาะดอก' +
          (ctx.n === 8 ? '' : ' ' + setup(ctx.n)[9].math + ' ห้ามจั่วเติม'),
      ) +
        item('talk', 'คว่ำไพ่แล้วบอกดอก', 'คนเริ่มส่งไพ่ 1 ใบให้ใครก็ได้ จะบอกดอกจริงหรือโกหกก็ได้') +
        item(
          'eye',
          'เชื่อ หรือ ไม่เชื่อ',
          'ตอบก่อนเปิดไพ่ ตัดสินจากคำพูดของคนส่งล่าสุด ถ้าคุณทายถูกเขารับไพ่โทษ ถ้าทายผิดคุณรับเอง',
          'mint',
        ) +
        (ctx.n === 2
          ? item('eye', 'เล่นสองคน', 'ผู้รับต้องตอบทันที', 'mint')
          : item(
              'swap',
              'หรือแอบดูแล้วส่งต่อ',
              'ส่งให้คนที่ยังไม่เคยเห็นไพ่ใบนี้ จะบอกดอกเดิมหรือเปลี่ยนก็ได้ คนสุดท้ายต้องตอบ ห้ามส่งต่อ',
              'mint',
            )) +
        item('flag', 'ใครรับไพ่โทษเริ่มตาถัดไป', 'หงายไพ่โทษแยกตามดอกไว้หน้าตัว ห้ามนำกลับมาใช้', 'pink') +
        '<div class="note"><b class="pink">แพ้คนเดียว</b> เมื่อได้ไพ่โทษดอกเดียวกันครบ 3 ใบ หรือถึงตาเริ่มส่งแล้วไม่มีไพ่ในมือ อีก ' +
        (ctx.n - 1) +
        ' คนชนะทันที</div>' +
        btn('เข้าใจแล้ว', 'dismiss'),
    )
  }
  function restart() {
    if (ended) return newGame()
    show(
      'เริ่มเกมใหม่?',
      '<p class="note">รวบไพ่ทั้งหมด สับแล้วแจกคนละ 6 ใบ จากนั้นสุ่มคนเริ่มใหม่</p>' +
        btn('สุ่มคนเริ่มใหม่', 'newGame', 'dice') +
        btn('เล่นเกมเดิมต่อ', 'dismiss', '', 'muted'),
    )
  }
  function finish() {
    show(
      'จบเกมแล้วใช่ไหม?',
      '<p class="note">คนที่ได้ไพ่โทษดอกเดียวกันครบ 3 ใบ หรือไม่มีไพ่ในมือตอนต้องเริ่มส่ง เป็นผู้แพ้</p>' +
        btn('ยืนยันจบเกม', 'end', 'flag') +
        btn('เล่นต่อ', 'dismiss', '', 'muted'),
    )
  }
  function newGame() {
    pick(ctx.guideN ?? ctx.n)
  }
  function end() {
    if (!ctx.save(-seat)) return
    ended = true
    dismiss()
    draw()
  }
  function resume() {
    if (!ctx.save(seat)) return
    ended = false
    draw()
  }

  const actions = { rules, dismiss, restart, finish, pick, current, newGame, end, resume }
  ctx.root.addEventListener(
    'click',
    (e) => {
      const button = (e.target as Element).closest<HTMLButtonElement>('button[data-action]')
      if (!button || e.detail > 1 || (dlg.contains(button) && !dlg.open)) return
      const key = button.dataset.action!
      if (Object.hasOwn(actions, key)) actions[key as keyof typeof actions]()
    },
    { signal: ctx.signal },
  )
  draw()

  return {}
}
