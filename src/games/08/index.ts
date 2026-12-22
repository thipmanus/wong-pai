import type { Context, Page } from '../../app/types'
import { style } from '../../app/style'
import { backButton } from '../../shared/view'
import css from './style.css?inline'
import html from './view.html?raw'
import { sheet } from '../../shared/view'
import { isR, pip, paths } from '../../shared/cards'
import { centerDeal } from '../../shared/setup'
export function mount(ctx: Context): Page {
  style(ctx, css)
  const deal = centerDeal(ctx.n)
  ctx.root.innerHTML = html
    .replace('8 คน', ctx.n + ' คน')
    .replace('กลางวง 12 ใบ', 'กลางวง ' + deal.middle + ' ใบ')
    .replace('K สูงสุด', deal.high + ' สูงสุด')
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
    low: 'M12 2v15m-6-6 6 6 6-6M4 21h16',
    high: 'M12 22V7m-6 6 6-6 6 6M4 3h16',
    middle: 'M3 3h7v8H3zM14 3h7v8h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    star: 'M12 2q0 10 10 10-10 0-10 10 0-10-10-10Q12 12 12 2Z',
    tick: 'm4 12 5 5L20 6',
    flip: 'M5 18a9 9 0 1 1 14 0M3 13v6h6m12-6v6h-6M9 7h6v9H9Z',
  })
  const suits = ['โพดำ', 'หัวใจ', 'ข้าวหลามตัด', 'ดอกจิก']
  const mask =
    '<svg class="loot" viewBox="0 0 44 38" aria-hidden="true"><path d="M13 3h18l-5 8q13 7 12 17 0 8-16 8T6 28Q5 18 18 11Z" fill="#efae4e" stroke="#452715" stroke-width="2"/><path d="M16 10h12v4H16z" fill="#803824"/><path d="m22 17 5 8-5 7-5-7z" fill="#ffefb9"/></svg>'
  const back =
    '<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M30 4 56 40 30 76 4 40Z" fill="#17395b" stroke="#efc884" stroke-width="1.7"/><path d="M30 10 51 40 30 70 9 40Z" fill="none" stroke="#efc884" stroke-width="1.2"/><path fill="#ffe0a4" transform="translate(17 27) scale(1.09)" d="' +
    paths[0] +
    '"/><path fill="#e9c588" d="m30 16 2 5-2 4-2-4zM30 57l2 4-2 4-2-4z"/></svg>'
  function card(s: number, n: number | string = 7) {
    const tint = isR(s) ? '#b62731' : '#162b28'
    const label = `<text x="15" y="26" fill="${tint}" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="24">${n}</text><path d="${paths[s]}" transform="translate(8 29) scale(.59)" fill="${tint}"/>`
    const pips =
      n === 7
        ? [
            [34, 24],
            [66, 24],
            [50, 46],
            [34, 70],
            [66, 70],
            [34, 116],
            [66, 116],
          ]
            .map(
              ([x, y]) =>
                `<path transform="translate(${x - 10} ${y - 10}) scale(.84) rotate(${y > 75 ? 180 : 0} 12 12)" d="${paths[s]}"/>`,
            )
            .join('')
        : '<path transform="translate(23 43) scale(2.25)" d="' + paths[s] + '"/>'
    return `<svg class="court" viewBox="0 0 100 140" role="img" aria-label="${n} ${suits[s]}"><rect x="1" y="1" width="98" height="138" rx="10" fill="#fff2cf" stroke="#ddb871" stroke-width="2"/><rect x="5" y="5" width="90" height="130" rx="6" fill="none" stroke="#d6b780" stroke-width="1.3"/>${label}<g transform="rotate(180 50 70)">${label}</g><g fill="${tint}">${pips}</g></svg>`
  }
  const trio = [1, 3, 2].map((s) => card(s)).join(''),
    fourth = card(0)
  $('art').innerHTML =
    trio +
    '<span class="burst">+</span>' +
    fourth +
    icon('star', 'glint') +
    icon('star', 'glint last')
  $('set').innerHTML = trio
  $('fourth').innerHTML = fourth + mask
  for (const n of ['low', 'high', 'middle', 'rules', 'start', 'win', 'end'])
    $(n).insertAdjacentHTML(
      'afterbegin',
      icon(({ win: 'cup', start: 'middle', end: 'flag' } as Record<string, string>)[n] || n),
    )
  for (const n of ['take', 'rob']) $(n).insertAdjacentHTML('beforeend', icon('arrow'))
  const guide = [
    [
      'จัดโต๊ะสำหรับ ' + ctx.n + ' คน',
      (ctx.n < 8 ? 'เก็บ A ถึง ' + deal.high + ' ครบทุกดอก ' : '') +
        'สับไพ่ ' +
        deal.deck +
        ' ใบ แจกคนละ 5 ใบ เรียงจาก A ถึง ' +
        deal.high +
        ' เก็บเป็นความลับ อีก ' +
        deal.middle +
        ' ใบคว่ำกลางวง ' +
        deal.layout +
        ' เว้นช่องที่เก็บไปแล้วไว้ที่เดิม',
    ],
    [
      'เลือกเปิดไพ่ทีละใบ',
      'เรียกใบต่ำสุดหรือสูงสุดของใครก็ได้ รวมตัวเอง หรือเลือกไพ่กลางวง เปิดให้ทุกคนเห็น เรียกคนเดิมซ้ำได้โดยดูเฉพาะใบที่ยังไม่เปิดในตานั้น ไพ่ในมือหมดก็ยังเล่นได้',
    ],
    [
      'เก็บชุดหรือคืนไพ่',
      'เลขหรือหน้าเดียวกันให้เปิดต่อ ไม่ต้องดูดอก ครบ 3 ใบ ให้เก็บเป็นคะแนนตรงหน้าคุณ ถ้าเลขไม่ตรงกัน ให้คืนทุกใบที่เปิดตานี้กลับที่เดิม ยกเว้นถ้าเจอใบที่ 4 ของชุดที่มีคนเก็บแล้ว',
    ],
    [
      'เปิดเจอใบที่ 4',
      'หยุดตาทันทีแม้เพิ่งเปิดใบแรก เก็บใบที่ 4 แล้วหยิบอีก 1 ใบจากชุดเลขเดียวกันของเพื่อน ถ้าเป็นชุดคุณเองให้เก็บเฉพาะใบที่ 4 คืนไพ่อื่นที่เปิดในตานี้กลับที่เดิม',
    ],
    [
      'จบตาและชนะเกม',
      'ทั้งเก็บชุด ปล้น หรือเปิดพลาด ให้ส่งตาตามเข็มนาฬิกา ไพ่คะแนนวางหงายแยกตามเลข ห้ามนำกลับขึ้นมือ ใครสะสมถึง 6 ใบก่อนชนะทันที',
    ],
  ]
  function rules(i = 0) {
    show(
      'กติกาเกม',
      guide
        .map(
          ([title, text], index) =>
            `<details ${i === index ? 'open' : ''}><summary>${index + 1}. ${title}</summary><p>${text}</p></details>`,
        )
        .join('') + '<button id="okay" class="cta">เข้าใจแล้ว</button>',
    )
    $('okay').onclick = () => panel.close()
  }
  $('rules').onclick = () => rules()
  function extreme(high: boolean) {
    const second = Math.min(8, deal.deck / 4 - 1)
    const hand: [number, string | number][] = [
      [0, 'A'],
      [1, 3],
      [2, Math.min(5, second - 1)],
      [3, second],
      [1, deal.high],
    ]
    if (deal.high === 5) hand[1][1] = 2

    show(
      high ? 'เรียกใบสูงสุด' : 'เรียกใบต่ำสุด',
      `<p>เลือกผู้เล่น 1 คน รวมถึงตัวเองได้ สมมติว่าเขาถือไพ่ 5 ใบนี้</p><div class="trio smallHand">${hand.map(([s, n]) => card(s, n)).join('')}</div>
 <div class="note">ถ้าขอใบ${high ? 'สูง' : 'ต่ำ'}สุด เขาต้องเปิด <b>${high ? deal.high + '♥' : 'A♠'}</b> ถ้าเรียกซ้ำในตาเดียวกัน ให้เปิด <b>${high ? second + '♣' : hand[1][1] + '♥'}</b> ซึ่งเป็นใบ${high ? 'สูง' : 'ต่ำ'}สุดที่เหลือ</div>
 <p class="label">ตัวอย่างนี้เลขไม่ตรงกัน</p><p>เมื่อยังไม่มีใครเก็บชุดของไพ่ใบที่สอง ให้คืนไพ่ทั้งสองใบและจบตา</p>
 <button id="okay" class="cta">กลับไปเล่นต่อ</button>`,
    )
    $('okay').onclick = () => panel.close()
  }
  $('low').onclick = () => extreme(false)
  $('high').onclick = () => extreme(true)
  $('take').onclick = () => {
    show(
      'เก็บชุด · ได้ 3 แต้ม',
      '<p>เปิดทีละใบจากมือใครก็ได้หรือกลางวง จนได้เลขเดียวกัน 3 ใบติดกันในตาเดียว</p><div class="trio">' +
        trio +
        '</div><div class="note"><b>เก็บ 3 ใบเป็นคะแนน</b> วางหงายไว้หน้าคุณ แล้วจบตา ไม่ต้องนำไพ่ขึ้นมือ</div><p class="label">ยังเหลือ 7♠ อีก 1 ใบในเกม</p><button class="cta" id="more">ดูว่าใครปล้นได้</button>',
    )
    $('more').onclick = () => steal(false)
  }
  function steal(after = false, mine = false) {
    show(
      'ไพ่ใบที่ 4 · ใครได้แต้ม?',
      `<div class="tabs"><button id="other">ชุดของเพื่อน</button><button id="mine">ชุดของเรา</button></div>
 <div class="thief">${fourth}<div><b>คุณเปิดเจอ 7♠</b><p id="setup"></p></div></div>
 <div class="scorebox" aria-live="polite" id="tally"></div>
 <div class="note" id="explain"></div>
 <p class="tip" style="margin-top:14px">คืนไพ่อื่นที่เปิดในตานี้ แล้วจบตาทันที</p>
 <button id="resolve" class="cta"></button><button class="tryagain" id="okay">กลับไปเล่นต่อ</button>`,
    )

    function paint() {
      $('mine').setAttribute('aria-pressed', String(mine))
      $('other').setAttribute('aria-pressed', String(!mine))
      $('setup').textContent = mine ? 'คุณเก็บชุดเลข 7 ไว้แล้ว' : 'เพื่อนเก็บชุดเลข 7 ไว้แล้ว'
      const column = (who: string, cards: string, delta: string, negative = false) =>
        `<div><b>${who}</b><div class="trio">${cards || 'ยังไม่มีไพ่'}</div><span class="delta ${negative ? 'minus' : ''}">${delta}</span></div>`
      $('tally').innerHTML = mine
        ? column('ชุดของคุณ', trio, '3 ใบ') +
          column('ใบที่เพิ่ม', after ? fourth : 'รอเก็บ', after ? '+1 ใบ' : '0 ใบ')
        : column('คุณ', after ? fourth + card(2) : '', after ? '0 → 2 ใบ' : '0 ใบ') +
          column('เพื่อน', after ? card(1) + card(3) : trio, after ? '3 → 2 ใบ' : '3 ใบ', after)
      $('explain').innerHTML = mine
        ? '<b>รวมเป็น 4 ใบ</b> เก็บ 7♠ เพิ่ม 1 แต้ม ชุดนี้ครบแล้ว ใครก็ปล้นไม่ได้'
        : after
          ? '<b>คุณได้ 2 แต้ม เพื่อนเสีย 1 แต้ม</b><br>คุณเก็บ 7♠ และหยิบ 7♦ จากชุดของเพื่อน'
          : '<b>เก็บ 7♠ แล้วปล้นเพิ่มอีก 1 ใบ</b> จากชุดเลข 7 ของเพื่อนเท่านั้น'
      $('resolve').textContent = after ? 'ย้อนดูก่อนเก็บ' : mine ? 'เก็บใบที่ 4' : 'ลองปล้นเพื่อน'
    }
    $('mine').onclick = () => {
      mine = true
      after = false
      paint()
    }
    $('other').onclick = () => {
      mine = false
      after = false
      paint()
    }
    $('resolve').onclick = () => {
      after = !after
      paint()
    }
    $('okay').onclick = () => panel.close()
    paint()
  }
  $('rob').onclick = () => steal()
  const table: [number | string, number][] = [
    [4, 3],
    [7, 1],
    ['J', 2],
    [2, 0],
    [5, 2],
    ['Q', 3],
    [7, 3],
    [9, 1],
    [7, 2],
    ['K', 0],
    [3, 3],
    [8, 2],
  ]
  const keys = [1, 6, 8]
  function practice() {
    show(
      'ลองเปิดไพ่กลางวง',
      `<div class="tryhead"><span>ตัวอย่าง 12 ใบ · <b id="count"></b></span><button class="outline" id="hint">ขอคำใบ้</button></div><div id="field"></div><div id="message" class="note" aria-live="polite"></div><div class="trialNav"><button id="reset" class="outline">เริ่มใหม่</button><button id="proceed" class="cta">กลับไปเล่นต่อ</button></div>`,
    )
    let opened = [1, 6],
      state = 'select',
      hinted = false
    const draw = () => {
      const lost = state === 'lost',
        won = state === 'won',
        collected = state === 'collected'
      $('count').textContent = collected ? 'เก็บแล้ว 3 ใบ' : 'เปิดแล้ว ' + opened.length + ' ใบ'
      ;($('hint') as HTMLButtonElement).disabled = state !== 'select'
      $('hint').style.opacity = state === 'select' ? '1' : '.38'
      $('hint').textContent = hinted ? 'ซ่อนคำใบ้' : 'ขอคำใบ้'
      const target = keys.find((i) => !opened.includes(i))
      $('field').innerHTML = table
        .map(([n, s], i) => {
          const up = opened.includes(i),
            empty = up && collected,
            marker = won ? ' match' : lost && i === opened.at(-1) ? ' miss' : ''
          return `<button class="slot${empty ? ' empty' : up ? ' revealed' + (isR(s) ? ' red' : '') + marker : hinted && target === i ? ' hinted' : ''}" data-pos="${i}" aria-label="ช่อง ${i + 1}${empty ? ' ว่าง' : up ? ' ' + n + ' ' + suits[s] : ''}" ${up || state !== 'select' ? 'disabled' : ''}>${empty ? icon('tick') : up ? n + pip(s) : back}</button>`
        })
        .join('')
      $('message').innerHTML = lost
        ? '<b>เลขไม่ตรงกัน · จบตา</b>คืนไพ่ทั้งหมดที่เปิดในตานี้ลงช่องเดิม ไม่มีใครได้แต้ม'
        : won
          ? '<b>ครบสามใบ! ได้ 3 แต้ม</b>ย้ายไพ่ 7 ทั้งสามใบไปกองคะแนนของคุณ เว้นช่องกลางวงไว้ตามเดิม'
          : collected
            ? '<b>เหลือ 9 ใบกลางวง</b>จบตาแล้ว ใครที่เปิดเจอ 7♠ ต่อจากนี้จะได้แต้ม'
            : hinted
              ? '<b>ลองแตะช่องที่มีกรอบทอง</b>ในตัวอย่างนี้ ไพ่เลข 7 อยู่ช่อง 2, 7 และ 9'
              : opened.length === 0
                ? '<b>ลองจำตำแหน่งเลข 7</b>แตะเปิดทีละใบ ไพ่ทุกใบยังอยู่ที่เดิม'
                : opened.length === 1
                  ? '<b>เลือกเปิดอีก 1 ใบ</b>หาไพ่เลขเดียวกัน ถ้าเลขไม่ตรง ตานี้จะจบทันที'
                  : '<b>เจอเลข 7 แล้ว 2 ใบ</b>ลองเปิดหาอีกใบ หงายไพ่ไว้ที่เดิม'
      $('proceed').textContent = lost
        ? 'คว่ำคืนที่เดิม'
        : won
          ? 'เก็บ 3 ใบ'
          : collected
            ? 'ดูใบที่ 4'
            : 'กลับไปเล่นต่อ'
    }
    $('field').onclick = (e) => {
      const btn = (e.target as Element).closest<HTMLButtonElement>('[data-pos]')
      if (!btn || state !== 'select' || btn.disabled) return
      const i = Number(btn.dataset.pos)
      opened.push(i)
      hinted = false
      if (table[i][0] !== table[opened[0]][0]) state = 'lost'
      else if (opened.length === 3) state = 'won'
      draw()
    }
    $('hint').onclick = () => {
      hinted = !hinted
      draw()
    }
    $('reset').onclick = () => {
      opened = [1, 6]
      state = 'select'
      hinted = false
      draw()
    }
    $('proceed').onclick = () => {
      if (state === 'select') return panel.close()
      if (state === 'collected') return steal(false, true)
      if (state === 'lost') {
        opened = []
        state = 'select'
      } else state = 'collected'
      draw()
    }
    draw()
  }
  $('start').onclick = practice
  $('middle').onclick = practice
  $('finish').innerHTML =
    `${icon('cup', 'trophy')}<h2>ใครถึง 6 แต้มก่อนชนะ</h2><p>นับเฉพาะไพ่ในกองคะแนนของแต่ละคน<br>ไพ่ 1 ใบ เท่ากับ 1 แต้ม</p><div class="note"><div class="receipt">เก็บชุดเลขเดียวกัน<b>+3 ใบ</b></div><div class="receipt">ปล้นชุดเพื่อน รวมใบที่เปิด<b>+2 ใบ</b></div><div class="receipt">เจอใบที่ 4 ของตัวเอง<b>+1 ใบ</b></div><div class="receipt">โดนเพื่อนปล้น<b>−1 ใบ</b></div></div><p>เช่น เก็บ 2 ชุดแต่โดนปล้น 1 ครั้ง<br>เหลือ 5 แต้ม ต้องเล่นต่อ</p><div><button class="cta" id="again">เล่นอีกเกม</button><button class="tryagain" id="return">กลับไปเล่นต่อ</button></div>`
  function view(end: boolean) {
    $('finish').hidden = !end
    $('play').hidden = end
    window.scrollTo(0, 0)
  }
  $('end').onclick = () => view(true)
  $('return').onclick = () => view(false)
  $('again').onclick = () => {
    view(false)
    rules()
  }

  return {}
}
