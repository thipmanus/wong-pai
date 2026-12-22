import type { Context, Page } from '../../app/types'
import { style } from '../../app/style'
import { backButton } from '../../shared/view'
import css from './style.css?inline'
import html from './view.html?raw'
import { sheet } from '../../shared/view'
import { isR, pip, court } from '../../shared/cards'
import { setup } from '../../shared/setup'
export function mount(ctx: Context): Page {
  style(ctx, css)
  ctx.root.innerHTML = html
  backButton(ctx)
  const $ = (id: string) => ctx.root.querySelector<HTMLElement>('#' + id)!

  const panel = ctx.root.querySelector<HTMLDialogElement>('#panel')!
  const icons: Record<string, string> = {
    rules: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
    draw: 'M6 19 2 5l12-3 1 3M9 7h12v15H9ZM12 14h6m-3-3v6',
    stay: 'M6 10V7a6 6 0 0 1 12 0v3M5 10h14q2 0 2 2v8q0 2-2 2H5q-2 0-2-2v-8q0-2 2-2ZM12 15v2',
    risk: 'M12 2 1 21h22ZM12 9v5m0 3v.5',
    J: 'M3 5h7v14H3zM13 8l4 4-4 4m5-8 4 4-4 4',
    Q: 'M12 2 3 5v6q0 7 9 11 9-4 9-11V5ZM12 8v7m-3.5-3.5h7',
    K: 'M6 2h12l4 4v12l-4 4H6l-4-4V6ZM9 8v8m6-8v8',
    arrow: 'm9 5 7 7-7 7',
    link: 'M2 8h17l-5-5M22 16H5l5 5',
    flag: 'M4 22V3c6-4 10 4 16 0v11c-6 4-10-4-16 0',
    forward: 'M2 12h20l-7-7m7 7-7 7',
    cup: 'M6 3h12v4q0 7-6 8-6-1-6-8ZM6 5H2q0 6 5 6m11-6h4q0 6-5 6M12 15v4l-5 2h10l-5-2',
  }
  const icon = (k: string, cls = '') =>
    `<svg class="${cls}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${k === 'cup' ? 1.2 : 1.9}" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${icons[k]}"/></svg>`

  icons.yes = 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6'
  icons.no = 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9l6 6M9 15l6-6'
  for (const k of ['rules', 'yes', 'no', 'end'])
    $(k).insertAdjacentHTML('afterbegin', icon(k === 'end' ? 'flag' : k))
  $('caseLink').insertAdjacentHTML('beforeend', icon('arrow'))
  const skills: Record<string, string[]> = {
    J: [
      'สอดแนม',
      'แอบดูไพ่คนอื่น 2 ใบ',
      'เลือกไพ่คว่ำ 2 ใบจากคนเดียวกันหรือคนละคนก็ได้ ดูคนเดียวแล้วคว่ำคืนที่เดิม',
      'ถ้าเห็น 10 แดง ให้จำตำแหน่งไว้ เผื่อใช้ Q แลกมาเปลี่ยนทีมในตาถัดไป',
    ],
    Q: [
      'แปรพักตร์',
      'แลกไพ่เรากับเพื่อนคนละ 1 ใบ',
      'เลือกไพ่คว่ำของเรา 1 ใบและของเพื่อน 1 ใบ สลับกันโดยไม่เปิดให้คนอื่นเห็น ทั้งคู่ดูไพ่ใหม่ของตัวเองได้',
      'แลกไพ่แดงออกแล้วรับไพ่ดำมา จากแดง 3 ดำ 2 ก็กลายเป็นแดง 2 ดำ 3 ได้ ถ้าไม่มี 10 บังคับทีม',
    ],
    K: [
      'บงการ',
      'สั่งเพื่อน 2 คนสลับไพ่กัน',
      'เลือกไพ่คว่ำของเพื่อน 2 คน คนละ 1 ใบ แล้วให้สลับกัน เฉพาะเจ้าของคนใหม่เท่านั้นที่ดูไพ่ได้',
    ],
  }

  $('roles').innerHTML = Object.entries(skills)
    .map(
      ([k, [t, d]]) =>
        `<button class="role ${k}" data-skill="${k}" aria-label="${k} ${t} ${d}">${court(k)}<span><strong><span class="index">${k}</span>${t}</strong><span class="desc">${d}</span></span>${icon('arrow', 'chev')}</button>`,
    )
    .join('')
  const show = sheet(panel)
  type Card = [number, number]
  function tile([n, s]: Card) {
    const label = ['โพดำ', 'หัวใจ', 'ข้าวหลามตัด', 'ดอกจิก'][s]
    return `<span role="img" aria-label="${n} ${label}" class="tile ${isR(s) ? 'red' : ''} ${n === 10 ? 'lock' : ''}">${n}${pip(s)}</span>`
  }
  const examples: [string, Card[]][] = [
    [
      'ไม่มี 10',
      [
        [2, 1],
        [5, 3],
        [7, 2],
        [8, 0],
        [9, 1],
      ],
    ],
    [
      '10 สีเดียว',
      [
        [2, 0],
        [5, 3],
        [10, 1],
        [8, 0],
        [9, 3],
      ],
    ],
    [
      '10 หักล้างกัน',
      [
        [10, 1],
        [3, 0],
        [7, 2],
        [9, 1],
        [10, 3],
      ],
    ],
    [
      '10 สามใบ',
      [
        [10, 0],
        [6, 1],
        [10, 2],
        [9, 1],
        [10, 3],
      ],
    ],
  ]
  $('fan').innerHTML = examples[1][1].map(tile).join('')
  function teamOf(cards: Card[]) {
    const reds = cards.filter((c) => isR(c[1])).length,
      tens = cards.filter((c) => c[0] === 10),
      delta = tens.reduce((acc, c) => acc + (isR(c[1]) ? 1 : -1), 0)
    return { reds, delta, tens: tens.length, red: delta ? delta > 0 : reds >= 3 }
  }
  function demo(i = 2) {
    show(
      'นับทีมจากไพ่ 5 ใบ',
      `<p>นับทั้งไพ่หงายและไพ่คว่ำ<br>ไพ่ 10 ต่างสีหักล้างกันทีละคู่</p>
 <div aria-live="polite"><div class="five" id="line"></div><div class="note" id="reason"></div></div>
 <div class="divider"></div><p>ลองเปลี่ยนชุดไพ่ตัวอย่าง</p>
 <div class="tabs" id="cases">${examples.map(([name], n) => '<button data-ex="' + n + '">' + name + '</button>').join('')}</div>
 <button class="cta" id="done">เข้าใจแล้ว</button>`,
    )
    function choose(index: number) {
      const cards = examples[index][1],
        { reds, delta, tens, red } = teamOf(cards)
      $('line').innerHTML = cards.map(tile).join('')
      const text = delta
        ? tens === 1
          ? 'มี 10 ' +
            (red ? 'แดง' : 'ดำ') +
            ' ใบเดียว จึงอยู่ทีม' +
            (red ? 'แดง' : 'ดำ') +
            ' แม้อีก 4 ใบจะเป็นสีตรงข้าม'
          : '10 แดงกับ 10 ดำหักล้างกัน 1 คู่ เหลือ 10 ดำอีกใบ จึงอยู่ทีมดำ'
        : (tens ? '10 ทั้งคู่หักล้างกัน นับสีทั้ง 5 ใบ' : 'ไม่มี 10 บังคับทีม ให้นับสีทั้ง 5 ใบ') +
          ' ได้แดง ' +
          reds +
          ' ดำ ' +
          (5 - reds) +
          ' จึงอยู่ทีม' +
          (red ? 'แดง' : 'ดำ')
      $('reason').innerHTML =
        '<div class="who ' +
        (red ? 'r' : 'd') +
        '">' +
        pip(red ? 1 : 0) +
        'ทีม' +
        (red ? 'แดง' : 'ดำ') +
        '</div><p>' +
        text +
        '</p>'
      ctx.root
        .querySelectorAll<HTMLButtonElement>('[data-ex]')
        .forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.ex) === index)))
    }
    ctx.root
      .querySelectorAll<HTMLButtonElement>('[data-ex]')
      .forEach((b) => (b.onclick = () => choose(Number(b.dataset.ex))))
    choose(i)
    $('done').onclick = () => panel.close()
  }
  $('team').onclick = () => demo()
  function explain(k: string) {
    const [name, short, text, example] = skills[k]
    show(
      k + ' · ' + name,
      `<div class="sample ${k}">${court(k)}<div><b>${short}</b><p>ใช้ได้ทุกดอก · เลือกผ่านได้</p></div></div><p>${text}</p>
 <div class="note bonus">${k === 'K' ? '<h3>ตัวอย่างสลับไพ่คว่ำ</h3><div class="swap" id="trade"></div><p id="story" aria-live="polite"></p><button id="switch" class="outline">ลองสลับไพ่</button>' : '<h3>ตัวอย่าง</h3><p>' + example + '</p>'}</div><p class="info">ใช้หรือผ่านแล้ว ให้วางไพ่สกิลไว้ใต้กอง</p><button id="done" class="cta">กลับไปเล่นต่อ</button>`,
    )
    if (k === 'K') {
      let swapped = false
      function trade() {
        const a = tile([8, 1]),
          b = tile([10, 0])
        $('trade').innerHTML =
          '<div>บอล' +
          (swapped ? b : a) +
          '</div>' +
          icon('link') +
          '<div>บอย' +
          (swapped ? a : b) +
          '</div>'
        $('story').innerHTML = swapped
          ? 'บอลได้ <b>10♠</b> มาแทน 8♥ เลยย้ายไปทีมดำทันที แม้ไพ่อีก 4 ใบจะเป็นสีแดง'
          : 'บอลมีไพ่แดง 5 ใบ ไม่มี 10 ถ้าแลก 8♥ กับ 10♠ ของบอย บอลจะอยู่ทีมไหน?'
        $('switch').textContent = swapped ? 'ย้อนดูก่อนสลับ' : 'ลองสลับไพ่'
      }
      trade()
      $('switch').onclick = () => {
        swapped = !swapped
        trade()
      }
    }
    $('done').onclick = () => panel.close()
  }
  $('roles').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-skill]')
    if (b) explain(b.dataset.skill!)
  }
  const deal = setup(ctx.n)[6]
  if (deal.status === 'skip')
    ctx.root.querySelector('.back-to-hub')!.append('แนะนำให้ข้าม · ' + deal.summary)
  const guide = [
    [
      'ตั้งวง ' + ctx.n + ' คน',
      (ctx.n < 8 ? deal.summary + ' ' : '') +
        'แยก J Q K ทั้ง 12 ใบ สับเป็นกองสกิล สับ A ถึง 10 แจกคนละ 5 ใบ ดูไพ่ตัวเองแล้วคว่ำเรียงตรงหน้า เริ่มจากคนที่วงเลือก วนตามเข็มนาฬิกา',
    ],
    [
      'ดูทีมของตัวเอง',
      'นับสีจากไพ่ทั้ง 5 ใบ รวมใบที่หงาย ถ้ามี 10 ให้ยึดสีของ 10 ก่อน ต่างสีหักล้างกันทีละคู่ ถ้าเหลือ 10 ให้ยึดสีที่เหลือ ถ้าไม่เหลือให้นับสีส่วนใหญ่จากทั้ง 5 ใบ เช็กทีมใหม่หลังสลับเสมอ',
    ],
    [
      'ทายสีเพื่อน',
      'เลือกไพ่คว่ำของคุณ 1 ใบ แล้วชี้ไพ่คว่ำของเพื่อน 1 ใบ ทายว่าไพ่เพื่อนเป็นสีแดงหรือดำ แล้วเปิดเฉพาะไพ่เพื่อนให้ทุกคนดู',
    ],
    [
      'ถ้าทายถูก',
      'หงายใบที่ทายไว้หน้าเพื่อน ไพ่คุณยังคว่ำที่เดิม ถ้าเกมยังไม่จบ ให้จั่วสกิล 1 ใบ ใช้หรือผ่านแล้ววางไว้ใต้กอง ไม่ต้องสับ',
    ],
    [
      'ถ้าทายผิด',
      'ย้ายไพ่ที่ทายผิดมาหงายหน้าคุณ แล้วส่งไพ่ที่คุณเลือกไว้ไปให้เพื่อนคว่ำแทนใบเดิม เพื่อนแอบดูใบใหม่ได้ ตานี้คุณไม่ได้จั่วสกิล',
    ],
    [
      'เมื่อมีคนหงายครบ 5 ใบ',
      'หยุดทันที ก่อนจั่วสกิล ทุกคนเปิดไพ่เพื่อตรวจทีมล่าสุด ทีมของคนที่หงายครบก่อนแพ้ อีกสีชนะ' +
        (deal.tips[2] ? ' ' + deal.tips[2] : ''),
    ],
  ]
  function rules(start = 0) {
    show(
      'กติกาเกม',
      guide
        .map(
          ([title, text], i) =>
            `<details ${i === start ? 'open' : ''}><summary>${i + 1}. ${title}</summary><p>${text}</p></details>`,
        )
        .join('') + '<button id="done" class="cta">เข้าใจแล้ว</button>',
    )
    $('done').onclick = () => panel.close()
  }
  $('rules').onclick = () => rules()
  $('guess').onclick = () => rules(2)
  $('score').innerHTML =
    `${icon('cup', 'cup')}<h2>หงายครบ 5 ใบ จบทันที</h2><p>หยุดก่อนจั่วสกิล แล้วเปิดไพ่ทุกคน<br>ตัดสินจากทีมล่าสุดหลังสลับไพ่</p><div class="note"><h3>ใครหงายครบก่อน ทีมคนนั้นแพ้</h3><div class="five">${examples[1][1].map(tile).join('')}</div><p>ตัวอย่างนี้มี <b>10♥ บังคับทีมแดง</b><br>ถึงจะมีไพ่ดำ 4 ใบ ก็ยังอยู่ทีมแดง</p><div class="divider"></div><div class="total">ทีมแดงแพ้ · ทีมดำชนะ</div></div><div><button class="outline" id="calc" style="width:100%">ดูตัวอย่างนับทีม</button><button class="cta" id="again">เล่นอีกเกม</button><button class="back" id="back">กลับไปเล่นต่อ</button></div>`
  function view(end: boolean) {
    $('score').hidden = !end
    $('play').hidden = end
    window.scrollTo(0, 0)
  }
  $('calc').onclick = () => demo()
  $('end').onclick = () => view(true)
  $('back').onclick = () => view(false)
  $('again').onclick = () => {
    view(false)
    rules()
  }

  return {}
}
