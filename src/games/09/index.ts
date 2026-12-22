import type { Context, Page } from '../../app/types'
import { style } from '../../app/style'
import { backButton } from '../../shared/view'
import css from './style.css?inline'
import html from './view.html?raw'
import { sheet, refreshCount } from '../../shared/view'
import { isR, paths } from '../../shared/cards'
import { bidLimit } from '../../shared/setup'

export const legacyKey = 'wongpai.khraifang.v1'
interface Bid {
  bid: number
  ended: boolean
}
export function valid(value: unknown, players: number): value is Bid {
  if (!value || typeof value !== 'object') return false
  const { bid, ended } = value as Partial<Bid>
  return (
    typeof bid === 'number' &&
    Number.isInteger(bid) &&
    bid >= 0 &&
    bid <= bidLimit(players) &&
    typeof ended === 'boolean'
  )
}
export function migrate(raw: string) {
  const payload: unknown = JSON.parse(raw)
  if (!valid(payload, 8)) throw Error('Invalid bid')
  return { payload, players: 8 }
}

export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  backButton(ctx)
  const $ = (id: string) => ctx.root.querySelector<HTMLElement>('#' + id)!

  const panel = ctx.root.querySelector<HTMLDialogElement>('#panel')!
  const icons: Record<string, string> = {
    rules: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
    arrow: 'm9 5 7 7-7 7',
    link: 'M2 8h17l-5-5M22 16H5l5 5',
    flag: 'M4 22V3c6-4 10 4 16 0v11c-6 4-10-4-16 0',
    forward: 'M2 12h20l-7-7m7 7-7 7',
    cup: 'M6 3h12v4q0 7-6 8-6-1-6-8ZM6 5H2q0 6 5 6m11-6h4q0 6-5 6M12 15v4l-5 2h10l-5-2',
  }
  const icon = (k: string, cls = '') =>
    `<svg class="${cls}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${k === 'cup' ? 1.2 : 1.9}" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${icons[k]}"/></svg>`

  const show = sheet(panel)

  Object.assign(icons, {
    add: 'M4 12h16M12 4v16',
    sub: 'M4 12h16',
    reset: 'M4 5v6h6M4 11a8.5 8.5 0 1 1 1.5 6',
  })
  const skull = `<g stroke="#331b20" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
<path d="M11 45C2 8 46-4 70 10 90 18 96 47 81 59L78 71 68 74 65 91 35 91 32 74 22 71 20 59Q12 54 11 45Z" fill="#fff0bc"/>
<path d="M20 47q-1-17 24-3c0 18-19 17-24 3Zm60 0q1-17-24-3c0 18 19 17 24 3ZM50 54l-6 12 6-3 6 3Z" fill="#311f20"/>
<path d="M29 40l6 5-5 6-5-6ZM69 40l6 5-5 6-5-6Z" fill="#c83e3d" stroke="none"/>
<path d="M32 74q18 5 36 0M40 78v11m10-10v11m10-12v11M42 13l8 6-5 6 7 6" fill="none"/>
<path d="M19 31q-8-4-9-14 11 0 17 9M26 19 19 4q11 1 17 14" fill="#388365"/>
<g transform="translate(73 21)" fill="#e75540">
<path d="M0-13Q9-20 14-9 23-4 16 5 16 13 6 14-1 21-7 14-18 13-16 4-24-6-13-9-8-20 0-13Z"/>
<path d="m-10 0 6-8 12 1 4 11-11 6-7-6 5-6 5 3" fill="none"/>
</g></g>`
  const rose = `<g stroke="#42231f" stroke-width="2.9" stroke-linejoin="round">
<path d="M54 90Q36 73 51 51" fill="none" stroke="#1b6440" stroke-width="5"/>
<path d="M49 82Q25 87 13 55q25-5 36 27M48 72Q55 53 86 54 75 78 48 72" fill="#37855b"/><path d="m28 65 21 17m0-10 21-11" fill="none"/>
<path d="M38 11Q62-5 68 13q25 2 15 23 0 19-20 20-16 19-34-3Q9 45 17 24 17 9 38 11Z" fill="#de4543"/>
<path d="M17 25q19-6 31 23 22-8 20-34Q43 7 33 25m-4 28 19-5m0 0q14-2 16 8m3-27 16-9M38 13l-5 12 21 8-7-10 8-3" fill="none"/>
<path d="m34 5-12-3 7 10m42 34 9-14-12 5" stroke="none" fill="#ffb752"/></g>`
  const seal = `<svg viewBox="0 0 110 108" aria-hidden="true"><path d="M7 31 55 103 103 31 75 9H35Z" fill="#153f35" stroke="#ebbf74" stroke-width="3"/><path d="M7 32h96L55 101ZM35 9l-7 23 27 69 27-69-7-23-20 23Z" fill="#318263" stroke="#ebbf74" stroke-width="2.3"/><path d="M55 84C49 76 22 59 35 46Q46 38 55 51q9-13 20-5C88 59 61 76 55 84Z" fill="#ffdda0"/><path d="M14 0l4 11 10 3-10 3-4 11-3-11L0 14l11-3Z" fill="#fff0b6"/></svg>`
  const crest = `<svg viewBox="0 0 110 105" aria-hidden="true"><path d="M8 20 4 6l12 9 12-3-6 11 6 12-13-5L4 39Z" fill="#ffd685"/><g transform="translate(8 8) rotate(-8 50 50)">${skull}</g></svg>`
  function face(n: string, s = 0) {
    const hazard = 'JQK'.includes(n),
      ink = hazard ? '#ffdc98' : isR(s) ? '#b92834' : '#152923'
    const label = `<g fill="${ink}"><text x="16" y="26" text-anchor="middle" font-family="Georgia" font-size="${n === '10' ? 19 : 24}" font-weight="bold">${n}</text><path d="${paths[s]}" transform="translate(9 29) scale(.58)"/></g>`
    return `<svg class="face" viewBox="0 0 100 140" aria-hidden="true"><rect x="1" y="1" rx="10" width="98" height="138" fill="${hazard ? '#891f32' : '#fff4d2'}" stroke="#ffde96" stroke-width="2"/><rect x="5" y="5" rx="7" width="90" height="130" fill="none" stroke="#dbb971"/><path d="m50 12 3 5-3 5-3-5ZM50 118l3 5-3 5-3-5Z" fill="#cc9549"/>${label}<g transform="rotate(180 50 70)">${label}</g><g transform="translate(10 30) scale(.8)">${hazard ? skull : n === 'A' ? rose : '<path transform="translate(26 25) scale(2.1)" fill="' + ink + '" d="' + paths[s] + '"/>'}</g></svg>`
  }
  function back(i: number) {
    return `<svg viewBox="0 0 100 140" class="face ${i === 2 ? 'mark' : ''}" aria-hidden="true"><rect x="1" y="1" width="98" height="138" rx="11" fill="#122c45" stroke="#f6cd80" stroke-width="2.7"/><rect x="6" y="6" width="88" height="128" rx="7" fill="none" stroke="#d4ae65" stroke-width="1.6"/><path d="M50 11 89 70 50 129 11 70Z M50 20 82 70 50 120 18 70Z" fill="none" stroke="#f2ce84" stroke-width="2"/><path d="M50 32 73 70 50 108 27 70Z" fill="#28517a"/><path d="${paths[0]}" fill="#ffe2a2" transform="translate(33 53) scale(1.4)"/><path d="m13 13 15 1-14 22Zm74 0-15 1 14 22ZM13 127l15-1-14-22Zm74 0-15-1 14-22Z" fill="#dbb466"/></svg>`
  }
  $('emblem').innerHTML = crest
  $('safeArt').innerHTML = face('4', 3) + face('A', 1) + face('9', 0)
  $('dangerArt').innerHTML = face('K')
  $('life').insertAdjacentHTML('afterbegin', seal)
  $('trap').insertAdjacentHTML('afterbegin', crest)
  for (const k of ['life', 'trap']) $(k).insertAdjacentHTML('beforeend', icon('arrow'))
  for (const k of ['sub', 'add', 'rules', 'goal', 'reset', 'end'])
    $(k).insertAdjacentHTML(
      'afterbegin',
      icon(({ goal: 'cup', end: 'flag' } as Record<string, string>)[k] || k),
    )
  $('count').insertAdjacentHTML(
    'beforebegin',
    `<svg viewBox="0 0 146 146" aria-hidden="true"><circle cx="73" cy="73" r="70" fill="#082d29" stroke="#cda760" stroke-width="2"/><circle cx="73" cy="73" r="65" fill="none" stroke="#eed095" stroke-width="7" stroke-dasharray="13 7.42"/><circle cx="73" cy="73" r="59" fill="#124739" stroke="#d9aa65" stroke-width="2"/><circle cx="73" cy="73" r="55.5" fill="none" stroke="#d2af7055"/></svg>`,
  )
  let { bid, ended } = valid(ctx.saved, ctx.n) ? ctx.saved : { bid: 0, ended: false }
  function draw() {
    $('game').hidden = ended
    $('score').hidden = !ended
    $('count').textContent = String(bid)
    ;($('sub') as HTMLButtonElement).disabled = bid === 0
    ;($('add') as HTMLButtonElement).disabled = bid === bidLimit(ctx.n)
    $('hint').textContent =
      bid === 0
        ? 'กด + เมื่อมีคนเปิดคำท้า'
        : bid === bidLimit(ctx.n)
          ? 'ถึงจำนวนสูงสุดแล้ว · เริ่มเปิดไพ่'
          : 'ห้ามท้าเกินจำนวนไพ่ที่วางบนโต๊ะ'
    ;($('reset') as HTMLButtonElement).disabled = bid === 0
    $('reset').textContent = bid === 0 ? 'รอเปิดคำท้า' : 'เริ่มรอบใหม่'
    $('reset').insertAdjacentHTML('afterbegin', icon(bid === 0 ? 'flag' : 'reset'))
  }
  function update(next: number, done = false) {
    if (!ctx.save({ bid: next, ended: done })) return
    bid = next
    ended = done
    draw()
  }
  $('add').onclick = () => update(bid + 1)
  $('sub').onclick = () => update(bid - 1)
  function items() {
    return [
      [
        'เตรียมไพ่สำหรับ ' + ctx.n + ' คน',
        'แจกไพ่ A–10 คนละ 3 ใบ และไพ่ J Q K คละกันคนละ 1 ใบ รวมคนละ 4 ใบ ดอกและสีไม่มีผล เก็บไพ่ที่เหลือ ' +
          (52 - bidLimit(ctx.n)) +
          ' ใบแยกไว้ใช้ทำเครื่องหมายชัยชนะ',
      ],
      [
        'เริ่มวางไพ่',
        'ทุกคนวางไพ่คว่ำคนละ 1 ใบ จากนั้นวนตามเข็มนาฬิกา เมื่อถึงตา วางเพิ่ม 1 ใบบนกองตัวเองหรือเปิดคำท้า ถ้ายังมีไพ่ชีวิตมากกว่า 1 ใบและวางหมดมือแล้ว ต้องเปิดคำท้า เว้นแต่เริ่มประมูลไปแล้ว',
      ],
      [
        'เปิดคำท้าและเพิ่มจำนวน',
        'คนแรกบอกจำนวนที่มั่นใจว่าเปิดได้โดยไม่เจอกับดัก จากนั้นหยุดวางไพ่ คนถัดไปต้องท้าเพิ่มหรือผ่าน เมื่อผ่านแล้วจะกลับมาท้าในรอบนี้ไม่ได้ คนที่เหลือคนเดียวหรือท้าครบจำนวนที่วางบนโต๊ะเป็นผู้เปิดไพ่',
      ],
      [
        'ใช้ตัวนับกลางวง',
        'กด + ให้ตรงกับยอดท้าล่าสุด ปุ่ม − ใช้แก้ตัวเลขที่กดเกินเท่านั้น ผู้เล่นปกติต้องท้าอย่างน้อยเท่ากองตัวเอง ตัวนับไปได้ถึง ' +
          bidLimit(ctx.n) +
          ' ใบ ให้เช็กจำนวนจริงบนโต๊ะทุกครั้ง',
      ],
      [
        'เปิดไพ่ตามคำท้า',
        'เปิดกองตัวเองจากใบบนลงล่างจนหมด แล้วเลือกเปิดใบบนสุดของกองใครก็ได้ทีละใบ เรียกคนเดิมซ้ำได้ หยุดทันทีเมื่อเปิดครบหรือเจอกับดัก ถ้าเหลือชีวิตเดียว เลือกเริ่มจากคนอื่นได้',
      ],
      [
        'เมื่อท้าสำเร็จ',
        'ครั้งแรก หยิบไพ่สำรองวางขวางไว้เป็นเครื่องหมาย เก็บไว้ข้ามรอบและห้ามปนกับไพ่ชีวิต เมื่อท้าสำเร็จครั้งที่สอง ชนะเกมทันที',
      ],
      [
        'เมื่อท้าพลาด',
        'เจอกับดักเพื่อน ให้เจ้าของกับดักสุ่มทิ้งไพ่ชีวิตของผู้ท้า 1 ใบจากทั้งหมด เจอของตัวเอง ให้ผู้ท้าเลือกเอง 1 ใบ ห้ามเปิดเผยไพ่ที่ทิ้ง ถ้าหมดชีวิตให้ออกจากเกม',
      ],
      [
        'เริ่มรอบถัดไป',
        'เก็บไพ่ชีวิตที่เหลือกลับมือ เริ่มรอบใหม่ที่ผู้ท้าคนล่าสุด ถ้าตกรอบให้คนถัดไปเริ่ม ทุกคนที่ยังอยู่ลงไพ่คว่ำคนละ 1 ใบ ถ้าเหลือคนเดียว คนนั้นชนะทันที',
      ],
    ]
  }
  function rules(first = 0) {
    show(
      'กติกาใครฝังไว้',
      items()
        .map(
          ([t, p], i) =>
            `<details ${i === first ? 'open' : ''}><summary>${i + 1}. ${t}</summary><p>${p}</p></details>`,
        )
        .join('') +
        '<button id="lifeRule" class="outline" style="width:100%;margin-top:14px">ดูกฎชีวิตสุดท้าย</button><button class="cta" id="ok">เข้าใจแล้ว</button>',
    )
    $('ok').onclick = () => panel.close()
    $('lifeRule').onclick = life
  }
  $('safe').onclick = () => rules()
  $('danger').onclick = () => penalty()
  $('rules').onclick = () => rules()
  function steps(lines: string[]) {
    return (
      '<ol class="steps">' +
      lines.map((text, i) => `<li><i>${i + 1}</i><span>${text}</span></li>`).join('') +
      '</ol>'
    )
  }
  function life() {
    show(
      'ชีวิตสุดท้าย',
      `<div class="lone">${face('Q', 2)}<div><strong>เหลือไพ่ชีวิต 1 ใบ</strong><br><span>นับทั้งในมือและบนโต๊ะ</span></div></div>
 ${steps(['<b>เริ่มรอบ</b> วางใบสุดท้ายคว่ำไว้หน้าตัวเอง', '<b>ช่วงวางไพ่</b> เลือกเปิดคำท้าหรือข้ามได้', '<b>ช่วงประมูล</b> เพิ่มคำท้าหรือผ่านได้ตามปกติ', '<b>ถ้าชนะประมูล</b> เริ่มเปิดจากกองใครก็ได้ แม้ใบสุดท้ายของคุณจะเป็นกับดัก'])}
 <div class="note"><b>ข้ามครบวงแล้วยังไม่มีคนท้า?</b><br>ถ้าทุกคนเหลือคนละใบ ให้คนเริ่มรอบเปิดคำท้าอย่างน้อย 1 ใบ</div>
 <button class="cta" id="ok">กลับไปเล่นต่อ</button>`,
    )
    $('ok').onclick = () => panel.close()
  }
  function penalty() {
    show(
      'เปิดเจอกับดัก',
      `<div class="tabs"><button id="other">กับดักเพื่อน</button><button id="mine">กับดักตัวเอง</button></div>
 <div aria-live="polite" id="penalty"></div>
 <div class="note"><b>ไพ่ที่เสียออกจากเกมถาวร</b><br>ผู้เสียไพ่ดูได้คนเดียว ถ้าไพ่หมดให้ตกรอบ</div>
 <button id="ok" class="cta">กลับไปเล่นต่อ</button>`,
    )
    function mode(mine: boolean) {
      $('mine').setAttribute('aria-pressed', String(mine))
      $('other').setAttribute('aria-pressed', String(!mine))
      $('penalty').innerHTML =
        `<div class="illustration">${mine ? face('4', 3) + face('A', 1) + face('K') + face('9', 0) : [0, 1, 2, 3].map(back).join('')}</div>
  <h3 class="emphasis">${mine ? 'ผู้ท้าเลือกทิ้งเอง 1 ใบ' : 'เจ้าของกับดักสุ่มทิ้ง 1 ใบ'}</h3>
  ${steps(mine ? ['ผู้ท้ารวมไพ่ชีวิตทั้งหมดของตัวเอง ทั้งในมือและบนโต๊ะ', 'เลือกไพ่ใบไหนก็ได้ รวมถึงกับดักที่เพิ่งเปิด แล้วทิ้งแบบคว่ำหน้า'] : ['ผู้ท้ารวมไพ่ชีวิตของตัวเองทั้งในมือและบนโต๊ะ สับแล้วคว่ำไว้', 'ให้เพื่อนที่วางกับดักใบนั้นสุ่มหยิบออก 1 ใบ โดยไม่ดูหน้าไพ่'])}`
    }
    $('other').onclick = () => mode(false)
    $('mine').onclick = () => mode(true)
    $('ok').onclick = () => panel.close()
    mode(false)
  }
  $('life').onclick = life
  $('trap').onclick = penalty
  function confirmChange(stop: boolean) {
    const word = stop ? 'จบเกม' : 'เริ่มรอบใหม่'
    show(
      word + 'ไหม?',
      `<p>${stop ? 'ไปหน้าสรุปเงื่อนไขชนะ ถ้ากดผิดยังกลับมาที่คำท้านี้ได้' : 'ล้างคำท้า ' + bid + ' ใบเป็น 0 แล้วเก็บไพ่ชีวิตที่เหลือกลับมือ เก็บเครื่องหมายชัยชนะเดิมไว้'}</p><div class="pair"><button class="outline" id="cancel">ยกเลิก</button><button class="cta" id="agree">${word}</button></div>`,
    )
    $('cancel').onclick = () => panel.close()
    $('agree').onclick = () => {
      if (!panel.open) return
      panel.close()
      update(stop ? bid : 0, stop)
      window.scrollTo(0, 0)
    }
  }
  $('reset').onclick = () => confirmChange(false)
  $('end').onclick = () => confirmChange(true)
  $('score').innerHTML =
    `${icon('cup', 'trophy')}<h2>จบเกม</h2><div class="note"><b>ชนะคำท้าครบ 2 ครั้ง</b><br>ไม่จำเป็นต้องชนะติดกัน<div class="divider"></div><b>หรืออยู่รอดเป็นคนสุดท้าย</b><br>เมื่อคนอื่นเสียไพ่ชีวิตจนหมด</div><p>ถ้าจะเล่นอีกเกม ให้คืนไพ่สำรองและแจกไพ่ใหม่<br>คนละ 3 ใบปลอดภัย และ 1 กับดัก</p><div><button class="cta" id="again">เล่นอีกเกม</button><button id="undo">กลับไปเล่นต่อ</button></div>`
  $('again').onclick = () => {
    if (!ended || !ctx.end()) return
    bid = 0
    ended = false
    refreshCount(ctx)
    draw()
  }
  $('undo').onclick = () => update(bid)
  draw()

  return {}
}
