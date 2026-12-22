import { style } from '../../app/style'
import type { Context, Page } from '../../app/types'
import { backButton, refreshCount } from '../../shared/view'
import html from './view.html?raw'
import css from './view.css?inline'
import { seat, setup } from '../../shared/setup'
import roles from './data/roles.json'
export const legacyKey = 'wongpai.liam.v11'
export function valid(first: unknown, n: number): first is number {
  return (
    Number.isInteger(n) &&
    n >= 4 &&
    n <= 8 &&
    typeof first === 'number' &&
    Number.isInteger(first) &&
    first >= 0 &&
    first <= n
  )
}
export function migrate(raw: string) {
  const value = JSON.parse(raw)
  if (!Array.isArray(value) || value.length !== 2 || !valid(value[1], value[0]))
    throw Error('Invalid seat')
  return { players: value[0], payload: value[1] }
}
export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  backButton(ctx)
  const $ = (id: string) => ctx.root.querySelector<HTMLElement>('#' + id)!
  const art = {
    fan: '<g transform="rotate(-18 7 16)"><rect x="3" y="3" width="12" height="17" rx="2"/></g><rect fill="#0a322d" x="9" y="4" width="12" height="17" rx="2" transform="rotate(9 15 13)"/><path d="m15 9 2 3-2 3-2-3z" fill="currentColor"/>',
    book: '<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15"/>',
    heart:
      '<path d="M12 21 3.5 12C-2 5 7 0 12 6 17 0 26 5 20.5 12Z" fill="currentColor" stroke="none"/>',
    coins:
      '<ellipse cx="9" cy="6" rx="7" ry="3"/><path d="M2 6v4q0 3 6 3M16 6v2M2 10v4q0 3 6 3"/><circle cx="16" cy="15" r="6"/><path d="m16 13-1 2 1 2 1-2z"/>',
    target:
      '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/>',
    crown: '<path d="M5 17 2 6l6 5 4-8 4 8 6-5-3 11zM6 20h12"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    dice: '<g transform="rotate(-16 12 12)"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path stroke-width="3" d="M8 8h.1M16 16h.1M12 12h.1M8 16h.1M16 8h.1"/></g>',
    reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
    deco: '<path stroke-width=".8" d="M1 12h16m-13-3h9m-9 6h9"/><path d="m19 9 2 3-2 3-2-3z" fill="currentColor"/>',
  }
  function icon(k: keyof typeof art, w = 21) {
    return (
      '<svg aria-hidden="true" width="' +
      w +
      '" height="' +
      w +
      '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      art[k] +
      '</svg>'
    )
  }
  ctx.root.querySelectorAll<HTMLElement>('[data-icon]').forEach((el) => {
    const k = el.dataset.icon as keyof typeof art
    el.innerHTML = icon(k, k === 'deco' ? 42 : k === 'book' ? 18 : 22)
  })
  const suits = ['โพดำ', 'โพแดง', 'ข้าวหลามตัด', 'ดอกจิก']
  const paths = [
    'M12 1C10 5 2 9 2 14c0 5 5 7 9 3q0 3-3 6h8q-3-3-3-6c4 4 9 2 9-3 0-5-8-9-10-13',
    'M12 22C10 18 1 13 1 7.7 1 .8 9 .2 12 6c3-5.8 11-5.2 11 1.7C23 13 14 18 12 22',
    'M12 0 21 12 12 24 3 12Z',
    'M10 10C3 5 12-3 16 3c2 3 0 6-2 7 9-4 12 8 4 9-2 0-4-1-5-3q0 4 3 7H8q3-3 3-7c-1 2-3 3-5 3C-2 18 1 6 10 10',
  ]
  function styleFor(i: number) {
    return (
      '--x:' + ((i % 4) * 100) / 3 + '%;--y:' + (i < 4 ? 0 : 100) + '%;--tone:' + roles[i].color
    )
  }
  function rank(i: number) {
    return roles[i].rank
  }
  function badge(i: number) {
    const s = i >> 1
    return (
      '<span class="cardIndex ' +
      ([1, 2].includes(s) ? 'red' : '') +
      '">' +
      rank(i) +
      '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="currentColor"><path d="' +
      paths[s] +
      '"/></svg></span>'
    )
  }
  function portrait(i: number) {
    return '<div class="portrait" aria-hidden="true"></div>' + badge(i)
  }
  $('grid').innerHTML = roles
    .map(
      ({ name, short }, i) =>
        '<button class="card" data-role="' +
        i +
        '" style="' +
        styleFor(i) +
        '" aria-label="' +
        name +
        ' ' +
        suits[i >> 1] +
        ' ' +
        rank(i) +
        ' ' +
        short +
        '">' +
        portrait(i) +
        '<span class="titleText"><b>' +
        name +
        '</b><small>' +
        short.replace(/([−+]\d)/g, '<em>$1</em>') +
        '</small></span></button>',
    )
    .join('')
  const sheet = $('sheet') as HTMLDialogElement
  function openSheet(body: string) {
    $('content').innerHTML = body
    if (!sheet.open) sheet.showModal()
    sheet.scrollTop = 0
    $('close').focus({ preventScroll: true })
  }
  function closeSheet() {
    sheet.close()
  }
  $('close').onclick = closeSheet
  sheet.onclick = (e) => {
    if (e.target === sheet) {
      const r = sheet.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        closeSheet()
    }
  }
  $('content').addEventListener('click', (e) => {
    if ((e.target as Element).closest('[data-back]')) closeSheet()
  })
  const backBtn = '<button class="mainBtn" data-back>กลับโต๊ะ</button>'
  $('grid').onclick = (e) => {
    const target = (e.target as Element).closest('button')
    if (!target) return
    const i = Number(target.dataset.role)
    const { name, timing: when, cost, skill: title, text: desc, notes } = roles[i]
    openSheet(
      '<div class="hero" style="' +
        styleFor(i) +
        '">' +
        portrait(i) +
        '<h2 id="caption">' +
        name +
        '</h2></div><div class="inner"><div class="tags"><span class="tag">' +
        suits[i >> 1] +
        ' ' +
        rank(i) +
        '</span><span class="tag">' +
        when +
        '</span><span class="tag">' +
        cost +
        '</span></div><h3>' +
        title +
        '</h3><p>' +
        desc +
        '</p><ul>' +
        notes.map((x) => '<li>' + x + '</li>').join('') +
        '</ul>' +
        backBtn +
        '</div>',
    )
  }
  const topics = [
    [
      'จัดโต๊ะและแจกไพ่',
      'เล่น 4–8 คน ใช้ไพ่ 52 ใบ เอาโจ๊กเกอร์ออก สับแล้วแจกคนละ <b>2 ใบลับ = 2 ชีวิต</b> เริ่มด้วย 0 เหรียญ ที่เหลือคว่ำไว้กลางวง<br><br>ก่อนเล่น ทุกคนเลือกได้ครั้งเดียวว่าจะเก็บทั้งมือหรือเปลี่ยนทั้ง 2 ใบ วางไพ่ที่เปลี่ยนแยกไว้คว่ำหน้า จั่วใหม่ให้ครบก่อนนำไพ่เก่ากลับไปสับรวมกอง<br><br>คนถือมือถือเป็นที่นั่ง 1 นับวนตามเข็มนาฬิกา สุ่มคนเริ่มแล้วเล่นวนไปทางเดียวกัน',
    ],
    [
      'เมื่อถึงตา ทำอะไรได้บ้าง',
      'เลือกทำ <b>เพียง 1 อย่าง</b> แล้วส่งตาให้คนถัดไปที่ยังมีชีวิต<br><br><b>เก็บเงิน</b> หยิบ 1 เหรียญ ใครก็ทำได้ ห้ามท้า<br><b>ใช้สกิล</b> อ้างมือปืน นักมายากล นักสืบ นักธุรกิจ หรือจอมโจร ดูวิธีใช้โดยแตะที่การ์ด<br><b>ประหาร</b> ถ้าเริ่มตาด้วย 4 เหรียญ ต้องจ่ายครบ 4 เลือกใครก็ได้อีก 1 คนให้เสีย 1 ชีวิตทันที ห้ามท้าและห้ามกัน<br><br>ตอบโต้นอกตาได้โดยไม่เสียตาถัดไป คนที่ยังมีชีวิตคนสุดท้ายชนะ',
    ],
    [
      'ใช้ไพ่เป็นเหรียญ',
      'รับเงินโดยหยิบไพ่จากบนกองมาวางคว่ำแยกจากไพ่ชีวิต ให้ทุกคนเห็นจำนวน ห้ามดูหน้าไพ่หรือใช้เป็นบทบาท<br><br>ถือได้สูงสุด <b>4 เหรียญ</b> รับแค่ส่วนที่ยังใส่ได้ เมื่อจ่ายให้กอง วางไว้ใต้สุด หากจ่ายให้เพื่อนหรือขโมย ให้ย้ายเหรียญคว่ำไปตรงหน้าเจ้าของใหม่ ทุกเหรียญถูกขโมยได้',
    ],
    [
      'บลัฟและท้าพิสูจน์',
      'อ้างบทบาทได้แม้ไม่มีไพ่ ยกเว้นทหารรับจ้าง ผู้เล่นที่ยังไม่ตกรอบคนไหนก็ท้าได้ ให้สิทธิ์คนแรกเพียงคนเดียวต่อการอ้างแต่ละครั้ง<br><br><b>ไม่มีคนท้า</b> เล่นต่อโดยไม่เปิดไพ่<br><br><b>มีไพ่จริง</b> เปิดใบที่ตรงบทบาท ใส่กลับกอง สับแล้วจั่วแทน 1 ใบ ผู้ท้าเสีย 1 ชีวิต จากนั้นทำสกิลต่อถ้าเป้าหมายยังอยู่<br><br><b>โกหก</b> ผู้ถูกท้าเสีย 1 ชีวิต ยกเลิกเฉพาะสกิลที่อ้าง หากโกหกตอนป้องกัน การโจมตีเดิมยังมีผล จึงอาจเสียสองชีวิตในตาเดียว',
    ],
    [
      'ลำดับการป้องกัน',
      'ประกาศสกิลและเป้าหมาย เปิดให้ท้าผู้ใช้ก่อน แล้วจึงให้เป้าหมายเลือกตอบโต้ได้ 1 ครั้ง เปิดให้ท้าคนตอบโต้ก่อนตัดสินผล<br><br><b>ถูกขโมย</b> ใช้จอมโจรหรือนักมายากล<br><b>ถูกลอบสังหาร</b> ใช้บอดี้การ์ดกัน หรือเจ้าพ่อมาเฟียจ่าย 1 เหรียญโยนไปคนที่สาม เป้าใหม่กันได้ด้วยบอดี้การ์ดเท่านั้น<br><b>ถูกประหาร</b> ป้องกันไม่ได้<br><br>มือปืนจ่ายทันทีที่ประกาศ ส่วนเจ้าพ่อจ่ายเมื่อเปลี่ยนเป้าสำเร็จ',
    ],
    [
      'เสียชีวิตและจบเกม',
      'เมื่อเสีย 1 ชีวิต เลือกหงายไพ่ในมือ 1 ใบไว้ตรงหน้า ใช้ใบนั้นอีกไม่ได้ ตรวจสิทธิ์ทหารรับจ้างหากถูกสังหารและยังเหลือชีวิต<br><br>เมื่อหมดมือให้คืนเหรียญทั้งหมดใต้กอง ออกจากเกมและห้ามท้า เหลือคนเดียวคนนั้นชนะ กดจบเกมเพื่อล้างผลสุ่ม',
    ],
  ]
  $('help').onclick = () =>
    openSheet(
      '<div class="inner"><h2 id="caption">กติกาเหลี่ยมจัด</h2><p class="bottomNote">บลัฟให้เนียน จับโกหกให้ทัน อยู่รอดเป็นคนสุดท้าย</p>' +
        topics
          .map(
            ([t, d], i) =>
              '<details ' +
              (i === (first ? 1 : 0) ? 'open' : '') +
              '><summary>' +
              t +
              '</summary><p>' +
              d +
              '</p></details>',
          )
          .join('') +
        backBtn +
        '</div>',
    )
  let count = ctx.n,
    first = valid(ctx.saved, ctx.n) ? ctx.saved : 0
  function render() {
    const blocked = count < 4
    for (const id of ['play', 'minus', 'plus'])
      ($(id) as HTMLButtonElement).disabled =
        blocked || (id === 'minus' && count === 4) || (id === 'plus' && count === 8)
    $('playerCount').textContent = count + ' คน'
    $('prep').hidden = !!first
    $('started').hidden = !first
    $('starter').innerHTML = icon('dice', 20) + 'เริ่มที่คนที่ ' + first
    $('tip').innerHTML = first
      ? 'เก็บเงิน +1 <b>◆</b> เริ่มตาด้วย 4 เหรียญ ต้องประหาร'
      : 'แตะการ์ดดูสกิล <b>◆</b> ใช้ไพ่จริง 1 สำรับ'

    if (blocked) $('tip').textContent = setup(count)[2].math
  }
  function result() {
    openSheet(
      '<div class="inner result"><div class="bigNumber"><span>' +
        first +
        '</span></div><h2 id="caption">คนที่ ' +
        first +
        ' เริ่มก่อน</h2><p>คนถือมือถือเป็นคนที่ 1<br>นับวนตามเข็มนาฬิกาให้ครบ ' +
        count +
        ' คน</p><p class="bottomNote">แจกคนละ 2 ใบ เริ่มด้วย 0 เหรียญ<br>ก่อนเล่นเปลี่ยนทั้งมือได้ 1 ครั้ง</p><button class="mainBtn" data-back>ดูโต๊ะเล่น</button></div>',
    )
  }

  function start() {
    if (count < 4 || ctx.signal.aborted) return
    const selected = seat(count)
    if (!ctx.save(selected, count)) return
    refreshCount(ctx)
    first = selected
    render()
    result()
  }
  $('minus').onclick = () => {
    count = Math.max(4, count - 1)
    render()
  }
  $('plus').onclick = () => {
    count = Math.min(8, count + 1)
    render()
  }
  $('play').onclick = () => {
    if (!first) start()
  }
  $('starter').onclick = result
  function confirmGame(restart: boolean) {
    openSheet(
      '<div class="inner"><h2 id="caption">' +
        (restart ? 'เริ่มเกมใหม่ไหม?' : 'จบเกมนี้ไหม?') +
        '</h2><p>' +
        (restart
          ? 'สุ่มคนเริ่มอีกครั้งสำหรับ ' + count + ' คน แล้วเก็บไพ่มาสับแจกใหม่'
          : 'ล้างผลสุ่ม แล้วกลับไปเลือกจำนวนผู้เล่น') +
        '</p><div class="confirmBar"><button class="flat" data-back>เล่นต่อ</button><button class="mainBtn" id="yes">' +
        (restart ? 'สุ่มใหม่' : 'จบเกม') +
        '</button></div></div>',
    )
    $('yes').onclick = () => {
      if (!sheet.open) return
      if (restart) start()
      else if (ctx.end()) {
        count = ctx.n
        refreshCount(ctx)
        first = 0
        render()
        closeSheet()
        $('play').focus({ preventScroll: true })
      }
    }
  }
  $('reset').onclick = () => confirmGame(true)
  $('end').onclick = () => confirmGame(false)
  render()

  return {}
}
