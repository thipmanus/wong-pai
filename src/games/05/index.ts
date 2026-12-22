import { style } from '../../app/style'
import type { Context, Page } from '../../app/types'
import { backButton, refreshCount } from '../../shared/view'
import html from './view.html?raw'
import css from './view.css?inline'
import { setup } from '../../shared/setup'
export const legacyKey = 'wongpai.thaewtaek.v1'
export function valid(step: unknown): step is number {
  return typeof step === 'number' && Number.isInteger(step) && step > 0 && step <= 7
}
export function migrate(raw: string) {
  if (raw === '0') return null
  if (!/^[1-7]$/.test(raw)) throw Error('Invalid round')
  return { players: 8, payload: Number(raw) }
}
export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  backButton(ctx)
  const $ = (id: string) => ctx.root.querySelector<HTMLElement>('#' + id)!
  const paths = [
    'M12 1C10 5 2 9 2 14c0 5 5 7 9 3q0 3-3 6h8q-3-3-3-6c4 4 9 2 9-3 0-5-8-9-10-13',
    'M12 22C10 18 1 13 1 7.7 1 .8 9 .2 12 6c3-5.8 11-5.2 11 1.7C23 13 14 18 12 22',
    'M12 0 21 12 12 24 3 12Z',
    'M10 10C3 5 12-3 16 3c2 3 0 6-2 7 9-4 12 8 4 9-2 0-4-1-5-3q0 4 3 7H8q3-3 3-7c-1 2-3 3-5 3C-2 18 1 6 10 10',
  ]
  paths.reverse()
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' '),
    suits = ['ดอกจิก', 'ข้าวหลามตัด', 'หัวใจ', 'โพดำ']
  function symbol(i: number, cls = '') {
    return (
      '<svg aria-hidden="true" class="' +
      cls +
      '" viewBox="0 0 24 24" fill="currentColor"><path d="' +
      paths[i] +
      '"/></svg>'
    )
  }
  function mini(n: number) {
    const s = n % 4,
      k = ranks[n >> 2]
    return (
      '<span role="img" aria-label="' +
      k +
      ' ' +
      suits[s] +
      '" class="mini ' +
      (s === 1 || s === 2 ? 'red' : '') +
      '">' +
      k +
      symbol(s) +
      '</span>'
    )
  }
  $('cards').innerHTML = suits
    .map(
      (s, i) =>
        `<button class="capacity ${i === 1 || i === 2 ? 'red' : ''}" data-s="${i}">${symbol(i, 'symbol')}<span class="sname">${i === 1 ? 'หลามตัด' : s}</span><span class="n"><b>${i + 3}</b><span>ใบ</span></span><span class="break">แตกใบที่ ${i + 4}</span></button>`,
    )
    .join('')
  function wheel() {
    let face =
      '<svg viewBox="0 0 260 260" role="img" aria-label="ลำดับไพ่ A ถึง K แล้ววนกลับ A"><defs><radialGradient id="felt"><stop stop-color="#205d4c"/><stop offset=".65" stop-color="#0b3933"/><stop offset=".68" stop-color="#00291f"/><stop offset=".96" stop-color="#092923"/><stop offset="1" stop-color="#020f0d"/></radialGradient><linearGradient id="g" x2=".4" y2="1"><stop stop-color="#fff5cc"/><stop offset=".42" stop-color="#d7ad5e"/><stop offset=".73" stop-color="#f4cf8a"/><stop offset="1" stop-color="#ab793f"/></linearGradient></defs><circle cx="130" cy="130" r="127" fill="url(#felt)" stroke="url(#g)" stroke-width="4"/>'
    for (const r of [121, 86, 82])
      face +=
        '<circle r="' +
        r +
        '" cx="130" cy="130" fill="none" stroke="url(#g)" stroke-width="' +
        (r === 86 ? 2 : 1) +
        '"/>'
    for (let i = 0; i < 13; i++) {
      const angle = (360 * i) / 13,
        a = (angle * Math.PI) / 180,
        x = 130 + 102 * Math.sin(a),
        y = 130 - 102 * Math.cos(a)
      face += `<g transform="rotate(${angle + 180 / 13} 130 130)" fill="#c6a76b"><path d="M130 20l2.4 7-2.4 7-2.4-7z"/><path d="M129 54h2v5h-2z"/></g>`
      if (!i) face += '<circle cx="130" cy="28" r="15" fill="url(#g)"/>'
      face += `<text text-anchor="middle" x="${x}" y="${y + 6.5}" font-family="Georgia,serif" font-size="20" font-weight="700" fill="${i ? '#fff2ca' : '#0c3427'}">${ranks[i]}</text>`
    }
    $('wheel').innerHTML =
      face +
      '<path d="M92 67A74 74 0 0 1 164 65" fill="none" stroke="#efcf89" stroke-width="2"/><path d="m167 67-10-1 4-7z" fill="#efcf89"/><path d="M99 197Q130 211 161 197" stroke="#ddb675" fill="none"/></svg>'
  }
  wheel()

  const resultHTML = $('result').innerHTML
  let step = valid(ctx.saved) ? ctx.saved : 0
  if (!step && !ctx.ended && ctx.save(1)) step = 1
  function render() {
    const deal = setup(ctx.n)[4]
    ctx.root.querySelector('.team b')!.textContent = String(ctx.n)
    const active = step > 0 && step < 7
    $('board').hidden = !active
    $('result').hidden = active
    if (active) {
      $('current').textContent = String(step)
      $('spots').innerHTML = Array.from(
        { length: 6 },
        (_, i) =>
          '<i class="' + (i < step ? 'lit ' : '') + (i === step - 1 ? 'now' : '') + '"></i>',
      ).join('')
    } else
      $('result').innerHTML =
        step === 7
          ? resultHTML
          : '<h2>จัดโต๊ะใหม่</h2><p>สับไพ่ 52 ใบ · ' +
            ctx.n +
            ' คน<br>' +
            deal.summary +
            '<br>' +
            deal.math +
            '</p>'
    $('next').textContent =
      step === 0
        ? 'เริ่มรอบแรก'
        : step === 7
          ? 'เล่นอีกเกม'
          : step === 6
            ? 'จบรอบ 6 · นับแต้ม'
            : 'รอบถัดไป'
    $('undo').textContent = step === 7 ? 'กลับไปรอบ 6' : 'ย้อนรอบ'
    ;($('undo') as HTMLButtonElement).disabled = step <= 1
    $('restart').hidden = $('divider').hidden = !active
    ctx.root.querySelector<HTMLElement>('.controls')!.hidden = !step
  }
  function change(s: number, restart = false) {
    if (s ? !ctx.save(s, restart ? ctx.guideN : ctx.n) : !ctx.end()) return
    step = s
    if (restart || !step) refreshCount(ctx)
    render()
    if (step >= 1 && step < 7) {
      $('current').classList.remove('pop')
      void $('current').offsetWidth
      $('current').classList.add('pop')
    }
  }
  render()
  let pending = false
  $('next').onclick = (e) => {
    if (pending || e.detail > 1) return
    pending = true
    queueMicrotask(() => {
      pending = false
    })
    change(step === 7 ? 1 : step + 1, step === 0 || step === 7)
  }
  $('undo').onclick = () => {
    if (step > 1) change(step - 1)
  }
  const sheet = $('sheet') as HTMLDialogElement
  function show(title: string, html: string) {
    $('caption').textContent = title
    $('body').innerHTML = html
    sheet.showModal()
    sheet.scrollTop = 0
  }
  $('close').onclick = () => sheet.close()
  sheet.onclick = (e) => {
    if (e.target === sheet) {
      const b = sheet.getBoundingClientRect()
      if (e.clientY < b.top || e.clientY > b.bottom || e.clientX < b.left || e.clientX > b.right)
        sheet.close()
    }
  }
  function confirmStep(s: number) {
    const label = s ? 'เริ่มใหม่' : 'จบเกม'
    show(
      label + 'ไหม?',
      `<p>${s ? 'เริ่มนับที่รอบ 1 อีกครั้ง ให้สับไพ่แล้วแจกใหม่' : 'ล้างรอบปัจจุบันและกลับไปหน้าจัดโต๊ะ'}</p><div class="duo"><button class="plain" id="cancel">ยกเลิก</button><button class="primary" id="agree">${label}</button></div>`,
    )
    $('agree').onclick = () => {
      if (!sheet.open) return
      sheet.close()
      change(s, s === 1)
    }
    $('cancel').onclick = () => sheet.close()
  }
  $('restart').onclick = () => confirmStep(1)
  $('end').onclick = () => confirmStep(0)
  $('rules').onclick = () => {
    const rows = [
      [
        'จัดโต๊ะสำหรับ ' + ctx.n + ' คน',
        'ใช้ไพ่ 52 ใบ เอาโจ๊กเกอร์ออก ' + setup(ctx.n)[4].summary + '<br>' + setup(ctx.n)[4].math,
      ],
      [
        'ลงไพ่รอบละ 1 ใบ',
        'ทุกคนเลือกไพ่คว่ำไว้แล้วเปิดพร้อมกัน ลงทีละใบจาก A ไป K เลขเท่ากันเรียง ♣ → ♦ → ♥ → ♠ วางครบ ' +
          ctx.n +
          ' ใบแล้วกดรอบถัดไป',
      ],
      [
        'ดูท้ายแถวเพื่อเลือกที่ลง',
        'เลือกท้ายแถวที่เล็กกว่าไพ่เราและใกล้ที่สุด ถ้าไม่มีใบที่เล็กกว่า ให้วนไปต่อท้ายแถวที่ใหญ่ที่สุด ดูท้ายแถวใหม่ทุกครั้งที่วางไพ่',
      ],
      [
        'ดูหัวแถวเพื่อเช็กว่าแตกไหม',
        'นับรวมหัวแถว ♣ จุ 3 ใบ ♦ จุ 4 ใบ ♥ จุ 5 ใบ ♠ จุ 6 ใบ ถ้าแถวเต็ม คนที่ลงใบถัดไปต้องเก็บไพ่เดิมทั้งแถวแยกไว้ ห้ามนำกลับมาเล่น ใบที่เพิ่งลงจะเป็นหัวแถวใหม่และกำหนดความจุใหม่',
      ],
      ['นับแต้มหลังรอบ 6', 'ไพ่ที่เก็บมาใบละ −1 แต้ม ไพ่ที่เหลือกลางวงไม่นับ คนที่เก็บน้อยที่สุดชนะ ถ้าเท่ากันให้ชนะร่วมกัน'],
    ]
    show(
      'กติกาแถวแตก',
      rows
        .map(
          ([t, p], i) =>
            '<details ' +
            (!i ? 'open' : '') +
            '><summary>' +
            (i + 1) +
            '. ' +
            t +
            '</summary><p>' +
            p +
            '</p></details>',
        )
        .join('') + '<button class="primary" id="try">ลองดูตัวอย่างลงไพ่</button>',
    )
    $('try').onclick = () => {
      sheet.close()
      lesson()
    }
  }
  $('cards').onclick = (e) => {
    const button = (e.target as Element).closest<HTMLElement>('[data-s]')
    if (!button) return
    const i = Number(button.dataset.s),
      n = i + 3,
      old = [4 + i, 10, 13, 17, 20, 26].slice(0, n),
      next = [15, 19, 23, 28][i]
    show(
      'หัวแถว' + suits[i],
      `<p>จุได้ <b>${n} ใบ</b> รวมหัวแถว ใบที่ ${n + 1} ทำแถวแตก</p><h3>สมมติว่าแถวนี้เต็มแล้ว</h3><div class="exampleRow">${old.map(mini).join('')}</div><div class="note">ถ้าคุณต้องลง ${mini(next)} ต่อแถวนี้ ให้เก็บไพ่เดิม ${n} ใบ แยกไว้ ได้ <b>−${n} แต้ม</b></div><p>ไพ่ ${mini(next)} เป็นหัวแถวใหม่ จุได้ <b>${3 + (next % 4)} ใบ</b></p><button class="primary" id="ok">เข้าใจแล้ว</button>`,
    )
    $('ok').onclick = () => sheet.close()
  }
  function nearest(tails: number[], n: number) {
    const before = tails.filter((x) => x < n)
    return tails.indexOf(Math.max(...(before.length ? before : tails)))
  }
  function lesson() {
    const tails = [4, 17, 30, 51],
      choices = [0, 16, 18]
    show(
      'ไพ่ใบนี้ลงแถวไหน?',
      `<p>ต่อท้ายไพ่ที่เล็กกว่าและใกล้ที่สุด ถ้าไม่มีใบเล็กกว่า ให้วนไปต่อใบใหญ่ที่สุด</p><h3>ตัวอย่างไพ่ท้ายแถวทั้ง 4 แถว</h3><div class="demo">${tails.map((n, i) => '<div class="part"><span>แถว ' + (i + 1) + '</span>' + mini(n) + '</div>').join('')}</div><h3>ลองแตะไพ่ที่จะลง</h3><div class="choices">${choices.map((n) => '<button data-n="' + n + '">' + mini(n) + '</button>').join('')}</div><div id="answer" class="note" aria-live="polite"></div><p class="pin">ลงทีละใบ แล้วเช็กท้ายแถวใหม่ทุกครั้ง</p>`,
    )
    const btns = [...ctx.root.querySelectorAll<HTMLButtonElement>('[data-n]')]
    function select(n: number) {
      const k = nearest(tails, n)
      ctx.root.querySelectorAll('.part').forEach((el, i) => el.classList.toggle('hot', i === k))
      btns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)))
      $('answer').innerHTML =
        '<b>ลงแถว ' +
        (k + 1) +
        '</b> · ' +
        (n === 0
          ? 'A♣ เล็กที่สุด จึงวนไปต่อ K♠ ซึ่งใหญ่ที่สุดในวง'
          : n === 16
            ? '5♣ เล็กกว่า 5♦ จึงต้องถอยไปต่อ 2♣'
            : '5♥ ใหญ่กว่า 5♦ พอดี จึงต่อแถวนี้ได้เลย')
    }
    btns.forEach((b) => (b.onclick = () => select(Number(b.dataset.n))))
    select(0)
  }
  $('learn').onclick = lesson

  return {}
}
