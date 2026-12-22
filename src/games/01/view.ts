import {
  def,
  gold,
  white,
  mute,
  ink,
  red,
  green,
  coral,
  ranks,
  rect,
  text,
  group,
  line,
  circle,
  icon,
  suit,
  star,
  btn,
  svg,
  eye,
  fan,
} from '../../hub/art'
import { rules, levels, pools, type Card } from './engine'
import type { Round } from './round'
const expert = levels[4]
const dim = '#a5c9be'
const pill = (
  id: string,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  primary = false,
  active = true,
) =>
  btn(
    id,
    name,
    rect(
      x,
      y,
      w,
      h,
      15,
      primary ? (active ? 'url(#amber)' : '#47655c') : '#123e36',
      primary ? 'none' : '#659284',
    ) + text(x + w / 2, y + h / 2 + 7, name, 19, !primary ? white : active ? ink : '#b6cbc4'),
  )
const ornament = (y: number) =>
  line('M70 ' + y + 'h99m62 0h99', '#668a6d') + star(200, y, 20) + star(183, y, 7) + star(217, y, 7)
function ruleText(id: number, y: number, color = white, main = false) {
  const l = rules[id].lines
  if (!l[0][1])
    return (
      text(
        200,
        l[1][0] ? y - 5 : y + 7,
        l[0][0],
        l[0][0].length > 26 ? 17 : l[0][0].length > 21 ? 19 : main ? 23 : 20,
        color,
      ) + text(200, y + 24, l[1][0], 16, mute, 400)
    )
  const z = l.flat().some((w) => w.length > 15) ? 15 : main ? 18 : 17
  return l
    .map(
      ([a, b], j) =>
        text(189, y - 10 + j * 33, a, z, color, 400, 'end') +
        star(200, y - 16 + j * 33, 9, gold) +
        text(211, y - 10 + j * 33, b, z, color, 700, 'start'),
    )
    .join('')
}
function sample(c: Card, x: number, y: number) {
  return group(
    x,
    y,
    rect(-30, -36, 60, 74, 9, '#042a25') +
      rect(-30, -39, 60, 74, 9, white) +
      text(0, -8, ranks[c[0]], 25, c[1] % 2 ? red : ink) +
      suit(c[1], 0, 13, 23),
  )
}
export function screen(v: Round) {
  const state = v.screen,
    home = state === 'home',
    active = state === 'rule',
    quiz = state === 'guess',
    end = ['win', 'lost', 'stop'].includes(state)
  let s =
    def.replace(
      '</defs>',
      '<linearGradient id="amber" x2="0" y2="1"><stop stop-color="#ffe39a"/><stop offset="1" stop-color="#f5bc55"/></linearGradient></defs>',
    ) +
    rect(0, 0, 400, 792, 0, 'url(#felt)') +
    rect(0, 0, 400, 792, 0, 'url(#grain)')
  s +=
    group(34, 34, rect(-12, -15, 23, 30, 4, '#366c5c', gold, 1.5), 1, -18) +
    group(39, 35, rect(-12, -15, 23, 30, 4, gold) + suit(0, 0, 0, 16), 1, 11) +
    text(64, 43, 'จับทาง', 25, white, 700, 'start')
  const tag = home ? 'ตั้งโต๊ะ' : active ? 'เฉพาะผู้คุม' : end ? 'จบรอบ' : quiz ? 'ทายกฎ' : 'ส่งมือถือ'
  s +=
    rect(151, 20, 93, 29, 14, '#19483e', '#588673') +
    text(197, 40, tag, 14, '#cef2df') +
    btn(
      'help',
      'วิธีเล่น',
      rect(337, 12, 45, 45, 22, '#17453e', '#3e695e') + text(359, 42, '?', 22, white),
    )
  s += btn(
    'lobby',
    'เลือกเกม',
    rect(252, 12, 77, 45, 20, '#17453e', '#3e695e') + text(290, 40, 'เลือกเกม', 15, white),
  )
  s += line('M20 69H380', '#427367') + star(200, 69, 11)
  if (home) {
    s +=
      group(48, 182, fan(0), 0.76) +
      text(200, 316, 'ใครจับทางได้ก่อน?', 28) +
      text(200, 350, 'ผู้คุมดูโจทย์ลับ ใครไพ่หมดได้ทายก่อน', 16, mute, 400)
    s +=
      rect(20, 375, 360, 92, 18, '#0b3832', '#497469') +
      text(38, 413, 'จำนวนคนทาย', 18, white, 700, 'start') +
      text(38, 442, 'รวมผู้คุม 1 คน เป็น ' + (v.count + 1) + ' คน', 15, mute, 400, 'start')
    for (const [act, x, t, able] of [
      ['dec', 210, '−', v.count > 2],
      ['inc', 319, '+', v.count < 12],
    ] as const)
      s += btn(
        act,
        t,
        rect(x, 398, 46, 47, 13, '#1e5247', '#558376') +
          text(x + 23, 430, t, 25, able ? gold : '#719489'),
      )
    s +=
      text(287, 431, v.count, 26) +
      text(20, 510, 'ระดับความยาก', 18, white, 700, 'start') +
      text(380, 510, 'ทั้งหมด ' + rules.length + ' โจทย์', 15, mute, 400, 'end')
    let x = 20
    levels.forEach((label, n) => {
      const selected = v.mode === n,
        w = [61, 60, 83, 60, 72][n],
        count = pools[n].length
      s += btn(
        'level' + n,
        label + ' ' + count + ' โจทย์',
        rect(
          x,
          529,
          w,
          77,
          13,
          selected ? '#ffda88' : '#123e36',
          selected ? '#fff0b2' : '#537a70',
          selected ? 2 : 1,
        ) +
          text(x + w / 2, 560, label, 15, selected ? ink : white) +
          text(x + w / 2, 588, count, 18, selected ? '#315044' : mute),
        selected,
      )
      x += w + 6
    })
    const sub = v.mode
      ? 'ใช้แล้ว ' + v.seen[v.mode].length + ' จาก ' + pools[v.mode].length + ' ข้อ · ครบแล้วเริ่มใหม่'
      : 'ง่าย 25% · ปานกลาง 40% · ยาก 25% · ยากมาก 10%'
    s += text(200, 640, sub, 15, gold, 400)
    s +=
      pill('draw', 'สุ่มโจทย์ลับ', 20, 660, 360, 62, true) +
      text(200, 756, 'ให้ผู้คุมถือเครื่องไว้ก่อนเปิดโจทย์', 15, dim, 400)
  } else if (active) {
    s +=
      eye(200, 110, 0.83) +
      line('M51 110H153M247 110H349', '#648a69') +
      star(153, 110, 10) +
      star(247, 110, 10)
    s += text(200, 161, 'ระดับ' + rules[v.id!].level + '  ·  ' + rules[v.id!].category, 16, gold)
    s += ruleText(v.id!, 214, white, true)
    const rule = rules[v.id!]
    s += rect(18, 271, 364, 274, 20, '#0a3530', '#4a7969')
    if (rule.memory) {
      s +=
        text(65, 310, 'เก่า', 15, mute) +
        text(134, 310, 'ล่าสุด', 15, mute) +
        text(237, 310, 'ลงได้', 16, green) +
        text(326, 310, 'ลงไม่ได้', 16, coral)
    } else {
      s +=
        text(84, 310, 'ใบก่อน', 16, mute) +
        text(201, 310, 'ลงได้', 16, green) +
        text(315, 310, 'ลงไม่ได้', 16, coral)
    }
    s += line('M' + (rule.memory ? 183 : 141) + ' 327V521M43 425H357', '#356359')
    v.ex.forEach(([p, yes, no, q], j) => {
      const y = 377 + j * 99
      if (rule.memory) s += sample(q!, 65, y) + sample(p, 134, y)
      else s += sample(p, 84, y)
      ;[yes, no].forEach((card, k) => {
        const x = (rule.memory ? [237, 326] : [201, 315])[k]
        s +=
          sample(card, x, y) +
          circle(x + 26, y + 29, 13, k ? coral : green, '#09342e', 2) +
          icon(k ? 'x' : 'ok', x + 26, y + 29, 17, ink, 3)
      })
    })
    const tips =
      rule.tips ||
      (rule.level === expert
        ? ['เช็กทั้งสีและคู่คี่ของใบล่าสุดที่ผ่าน', 'ถ้าตรงไม่ครบสองข้อ ให้ใช้ “กรณีอื่น”']
        : ['ใช้ใบล่าสุดที่ผ่านเป็นใบก่อนเสมอ', 'ถ้าลงผิด ให้เก็บคืนมือและใช้ใบเดิมเทียบต่อ'])
    s +=
      text(24, 580, 'คำแนะนำผู้คุม', 17, gold, 700, 'start') +
      text(24, 609, tips[0], 16, mute, 400, 'start') +
      text(24, 634, tips[1], 16, mute, 400, 'start')
    s +=
      pill('redraw', 'สุ่มใหม่', 20, 663, 112, 59) + pill('empty', 'มีคนไพ่หมด', 144, 663, 236, 59, true)
  } else if (quiz) {
    s +=
      text(200, 112, 'คนที่ ' + v.turn + ' จาก ' + v.count, 16, gold) +
      text(200, 162, 'กฎลับคือข้อไหน?', 28) +
      text(200, 195, 'เลือก 1 ข้อ แล้วกดยืนยัน', 16, mute, 400)
    v.options.forEach((id, j) => {
      const y = 221 + j * 134,
        sel = v.chosen === j
      s += btn(
        'guess' + j,
        rules[id].lines.flat().join(' '),
        rect(
          18,
          y,
          364,
          118,
          18,
          sel ? '#225245' : '#0b3731',
          sel ? gold : '#50796c',
          sel ? 2.5 : 1,
        ) +
          circle(200, y + 16, 14, sel ? gold : '#245547') +
          text(200, y + 21, 'ABC'[j], 15, sel ? ink : gold) +
          ruleText(id, y + 72),
      )
    })
    s += pill('submit', 'ยืนยันคำตอบ', 20, 663, 360, 59, true, v.chosen !== null)
  } else if (end) {
    const win = state === 'win'
    s +=
      fan(220) +
      text(
        200,
        394,
        win ? 'จับทางได้แล้ว!' : state === 'lost' ? 'ทายครบทุกคนแล้ว' : 'จบเกมแล้ว',
        28,
        win ? green : white,
      ) +
      text(
        200,
        431,
        win
          ? 'คนที่ ' + v.turn + ' ทายถูก'
          : state === 'lost'
            ? 'รอบนี้ยังไม่มีใครทายถูก'
            : 'เปิดเฉลยให้เพื่อนดูได้เลย',
        17,
        mute,
        400,
      )
    s +=
      rect(18, 474, 364, 145, 20, '#0b3731', '#689278') +
      text(200, 514, 'เฉลยกฎลับ', 17, gold) +
      ruleText(v.id!, 564)
    s += pill('home', 'กลับไปตั้งโต๊ะ', 20, 669, 360, 60, true)
  } else {
    s +=
      fan(244) +
      text(
        200,
        418,
        state === 'hide' ? 'ซ่อนโจทย์แล้ว' : v.turn === 1 ? 'ได้เวลาทายกฎ' : 'ยังไม่ถูก!',
        29,
        state === 'pass' && v.turn > 1 ? coral : white,
      )
    s += text(
      200,
      466,
      state === 'hide'
        ? 'ส่งให้ผู้คุมดูเท่านั้น'
        : v.turn === 1
          ? 'ส่งมือถือให้คนที่ไพ่หมดก่อน'
          : 'ส่งมือถือให้คนถัดไปตามเข็มนาฬิกา',
      19,
      mute,
    )
    s +=
      ornament(521) +
      text(200, 586, state === 'hide' ? 'กฎเดิมยังอยู่' : 'คนที่ ' + v.turn + ' จาก ' + v.count, 18, gold)
    s += pill(
      state === 'hide' ? 'unhide' : 'open',
      state === 'hide' ? 'ผู้คุมเปิดโจทย์' : 'เปิดตัวเลือก',
      20,
      661,
      360,
      61,
      true,
    )
  }
  if (!home && !end) {
    if (active)
      s += btn(
        'hide',
        'ซ่อนโจทย์',
        rect(19, 736, 166, 48, 10, '#0b3630') + text(102, 766, 'ซ่อนโจทย์', 16, mute),
      )
    const x = active ? 213 : 118
    s += btn(
      'end',
      'จบเกม',
      rect(x, 736, 165, 48, 12, '#0b3630') + text(x + 82, 766, 'จบเกม', 16, '#ffb6a5'),
    )
  }
  return svg(400, 792, s)
}
