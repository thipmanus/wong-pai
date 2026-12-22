import type { Context, Page } from '../../app/types'
import { style } from '../../app/style'
import { backButton } from '../../shared/view'
import css from './style.css?inline'
import html from './view.html?raw'
import { sheet } from '../../shared/view'
import { paths, court } from '../../shared/cards'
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
  for (const k of ['rules', 'draw', 'stay', 'risk']) $(k).insertAdjacentHTML('afterbegin', icon(k))
  $('try').insertAdjacentHTML('afterbegin', icon('link'))
  $('demo').insertAdjacentHTML('beforeend', icon('arrow', 'chev'))
  $('end').insertAdjacentHTML('afterbegin', icon('flag'))
  const skills: Record<string, string[]> = {
    J: [
      'ยัดเยียด',
      'บังคับคนอื่นจั่ว 1 ใบ',
      'เลือกคนที่ยังเล่นอยู่ให้จั่วทันที ถ้าเขาได้ J หรือ K เขาเลือกเป้าหมายต่อได้ รวมถึงคุณด้วย',
      'ถ้าไม่มีคนอื่นให้เลือก ให้ทิ้ง J แล้วเล่นต่อ',
    ],
    Q: [
      'ประกันชีวิต',
      'กันเลขซ้ำได้ 1 ครั้ง',
      'วาง Q ไว้ข้างไพ่ของคุณ พอเจอเลขซ้ำ ให้ทิ้ง Q พร้อมใบใหม่ที่ซ้ำ เก็บใบเดิมไว้แล้วเล่นต่อ',
      'Q ช่วยเฉพาะตอนเลขซ้ำ กันคำสั่งจั่วของ J หรือคำสั่งหยุดของ K ไม่ได้',
    ],
    K: [
      'ปิดปาก',
      'สั่งคนอื่นหยุดทันที',
      'เลือกคนที่ยังเล่นอยู่ 1 คน เขาต้องหยุดและล็อกแต้มทันที หลังจากนั้นใครก็ใช้สกิลใส่เขาไม่ได้',
      'ถ้าไม่มีคนอื่นให้เลือก ให้ทิ้ง K แล้วเล่นต่อ',
    ],
  }

  $('roles').innerHTML = Object.entries(skills)
    .map(
      ([k, [t, d]]) =>
        `<button class="role ${k}" data-skill="${k}" aria-label="${k} ${t} ${d}">${court(k)}<span><strong><span class="index">${k}</span>${t}</strong><span class="desc">${d}</span></span>${icon('arrow', 'chev')}</button>`,
    )
    .join('')
  const show = sheet(panel)
  function explain(k: string) {
    const [name, d, how, extra] = skills[k]
    show(
      k + ' · ' + name,
      `<div class="sample ${k}">${court(k)}<div><b>${d}</b><p>ทุกดอก · 0 แต้ม</p></div></div><p>${how}</p><div class="divider"></div><p>${extra}</p><button class="cta" id="showcase">ลองดูตัวอย่าง</button>`,
    )
    $('showcase').onclick = () => demo(k)
  }
  $('roles').onclick = (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('[data-skill]')
    if (btn) explain(btn.dataset.skill!)
  }
  function demo(k = 'K') {
    show(
      'ถ้าเพื่อนโดน J',
      `<p>คุณเปิด J และสั่งให้เพื่อนจั่ว 1 ใบ</p><div class="flow"><div class="side">${court('J')}คุณเปิด J</div>${icon('forward')}<div class="side" id="friend"></div></div><div class="divider"></div><p>ลองเปลี่ยนไพ่ที่เพื่อนจั่วได้</p><div class="tabs">${['8', 'J', 'Q', 'K'].map((c) => '<button data-rank="' + c + '">' + c + '</button>').join('')}</div><div id="outcome" class="note" aria-live="polite"></div><button class="cta" id="done">กลับไปเล่นต่อ</button>`,
    )
    const outcomes: Record<string, string> = {
      '8': '<b>เพื่อนได้ 8 แต้มเพิ่ม</b> ถ้ามี 8 อยู่แล้วจะแตก เว้นแต่มี Q ช่วยไว้',
      J: '<b>เพื่อนสั่งให้คุณจั่วคืนได้</b> ถ้าเปิดได้ไพ่สกิลอีก ก็ใช้ต่อได้ทันที',
      Q: '<b>เพื่อนได้เกราะไว้ 1 ครั้ง</b> ครั้งหน้าที่เลขซ้ำ ให้ทิ้ง Q กับใบที่ซ้ำแล้วเล่นต่อ',
      K: '<b>เพื่อนสั่งให้คุณหยุดได้ทันที!</b> คุณได้แต้มเท่าที่มี และจั่วต่อไม่ได้แล้ว',
    }
    const tabs = [...ctx.root.querySelectorAll<HTMLButtonElement>('[data-rank]')]
    function choose(n: string) {
      $('friend').innerHTML = court(n, n === 'J') + 'เพื่อนจั่วได้ ' + n
      $('outcome').innerHTML = outcomes[n]
      tabs.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.rank === n)))
    }
    tabs.forEach((btn) => (btn.onclick = () => choose(btn.dataset.rank!)))
    choose(k)
    $('done').onclick = () => panel.close()
  }
  $('demo').onclick = () => demo()
  $('rules').onclick = () => {
    const r = [
      [
        'เริ่มเกม',
        'ใช้ไพ่ 52 ใบ ไม่ใส่โจ๊กเกอร์ แจกหงายให้ผู้เล่น ' +
          ctx.n +
          ' คน คนละ 1 ใบ วางที่เหลือคว่ำเป็นกองจั่ว ถ้าเปิดได้สกิลตั้งแต่แรก ให้ใช้ตามลำดับที่นั่ง เริ่มจากคนแรก',
      ],
      [
        'เมื่อถึงตาคุณ',
        'เลือกจั่วเพิ่ม 1 ใบหรือหยุดเพื่อล็อกแต้ม แล้ววนตามเข็มนาฬิกา ข้ามคนที่หยุดหรือแตกไปแล้ว คนสุดท้ายยังจั่วต่อได้จนกว่าจะหยุด แตก หรือไพ่หมด',
      ],
      [
        'เลขซ้ำกับไพ่ของใครถึงแตก?',
        'ดูเฉพาะไพ่ของตัวเอง A ถึง 10 เลขเดียวกันต่างดอกก็แตก ได้ 0 แต้ม ถ้ามี Q ให้ทิ้ง Q หนึ่งใบพร้อมใบใหม่ที่ซ้ำ แล้วเล่นต่อได้',
      ],
      [
        'ถ้าจั่วได้สกิลต่อกัน',
        'J กับ K ใช้ทันทีแล้วทิ้ง เลือกได้เฉพาะคนอื่นที่ยังเล่นอยู่ ถ้าไม่มีเป้าหมายให้ทิ้งไป ส่วน Q เก็บไว้กันเลขซ้ำได้ใบละครั้ง เมื่อจบทุกสกิลแล้วให้คนถัดจากเจ้าของตาเดิมเล่นต่อ',
      ],
      [
        'เกมจบตอนไหน?',
        'เมื่อทุกคนหยุดหรือแตก หรือเปิดไพ่ใบสุดท้ายแล้วทำตามผลของไพ่เท่าที่ทำได้ ให้รวมแต้ม A ถึง 10 ของแต่ละคน ใครแต้มมากที่สุดชนะ',
      ],
    ]
    show(
      'กติกาเกม',
      r
        .map(
          ([t, p], i) =>
            `<details ${i === 0 ? 'open' : ''}><summary>${i + 1}. ${t}</summary><p>${p}</p></details>`,
        )
        .join('') + '<button class="cta" id="okay">เข้าใจแล้ว</button>',
    )
    $('okay').onclick = () => panel.close()
  }

  function handCard(n: number | string, s: number) {
    return `<span class="${s === 1 || s === 2 ? 'red' : ''}">${n}<svg viewBox="0 0 24 24"><path fill="currentColor" d="${paths[s]}"/></svg></span>`
  }
  $('score').innerHTML =
    `${icon('cup', 'cup')}<div><h2>ใครแต้มสูงสุดชนะ</h2><p>รวมไพ่ A ถึง 10 ของแต่ละคน</p></div><div class="note"><h3>ตัวอย่างการนับแต้ม</h3><div class="hand">${handCard('A', 0) + handCard(5, 1) + handCard(9, 3) + handCard('Q', 2)}</div><div class="total">1 + 5 + 9 + 0 = 15 แต้ม</div></div><div><h3>คนที่แตกได้ 0 แต้ม</h3><p>คนที่หยุดหรือยังอยู่ตอนไพ่หมด<br>ได้แต้มตามไพ่ที่เก็บไว้</p></div><div><button class="cta" id="again">เล่นอีกเกม</button><button class="back" id="back">กลับไปเล่นต่อ</button></div>`
  function view(end: boolean) {
    $('score').hidden = !end
    $('play').hidden = end
    window.scrollTo(0, 0)
  }
  $('end').onclick = () => view(true)
  $('back').onclick = () => view(false)
  $('again').onclick = () => {
    view(false)
    $('rules').click()
  }

  return {}
}
