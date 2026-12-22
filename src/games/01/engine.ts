// Stable rule IDs and predicate order from WongPai.html.
export type Card = [rank: number, suit: number]
type Check = (next: Card, last: Card, older: Card) => boolean
type Feature = { key: string; names: string[]; value: (c: Card) => number }
type Hints = {
  memory?: boolean
  tips?: string[]
  split?: (c: Card) => number
  splitPair?: (p: Card, q: Card) => number
}
interface Rule extends Hints {
  a?: number
  b?: number
  flip?: number
  category: string
  family: string
  level: string
  lines: string[][]
  test: Check
}
const suits = ['โพดำ', 'โพแดง', 'ดอกจิก', 'ข้าวหลามตัด']
const features: Feature[] = [
  { key: 'สี', names: ['สีดำ', 'สีแดง'], value: ([, i]) => i % 2 },
  { key: 'คู่คี่', names: ['แต้มคี่', 'แต้มคู่'], value: ([r]) => r % 2 },
  { key: 'แต้ม', names: ['แต้ม 1–7', 'แต้ม 8–13'], value: ([r]) => +(r >= 7) },
  { key: 'ดอก', names: [' ♠︎ หรือ ♥︎', ' ♣︎ หรือ ♦︎'], value: ([, i]) => +(i > 1) },
]
export const rules: Rule[] = []
for (let a = 0; a < 4; a++)
  for (let b = 0; b < 4; b++)
    for (let flip = 0; flip <= 1; flip++) {
      const f = features[a],
        g = features[b]
      let lines = [0, 1].map((i) => ['ใบก่อน' + f.names[i], 'ลง' + g.names[i ^ flip]])
      if (a === b && a < 3)
        lines = [
          [
            [
              ['ลงสีเดียวกับใบก่อน', 'ลงคนละสีกับใบก่อน'],
              ['คงคู่คี่ตามใบก่อน', 'สลับคู่กับคี่จากใบก่อน'],
              ['ลงแต้มกลุ่มเดิม', 'ลงแต้มคนละกลุ่ม'],
            ][a][flip],
            '',
          ],
          [a === 2 ? 'แบ่งเป็น 1–7 และ 8–13' : '', ''],
        ]
      rules.push({
        a,
        b,
        flip,
        lines,
        family: 'map',
        category: a === 0 ? 'สี' : a === 1 ? 'คู่คี่' : a === 2 ? 'ช่วงแต้ม' : 'ดอกไพ่',
        split: f.value,
        test: (c, p) => g.value(c) === (f.value(p) ^ flip),
        level: a === b && a < 3 ? 'ง่าย' : a === 3 || b === 3 ? 'ยาก' : 'ปานกลาง',
      })
    }
// Keep IDs 0–31 stable for rounds already in progress.
for (let color = 0; color < 2; color++)
  for (let parity = 0; parity < 2; parity++) {
    const a = 4 + color * 2 + parity
    const condition = 'ใบก่อน' + features[0].names[color] + ' ' + features[1].names[parity]
    const match = (p: Card) =>
      Number(features[0].value(p) === color && features[1].value(p) === parity)

    for (let b = 0; b < 3; b++)
      for (let flip = 0; flip < 2; flip++) {
        const target = features[b]
        const lines = [
          [condition, 'ลง' + target.names[1 ^ flip]],
          ['กรณีอื่น', 'ลง' + target.names[flip]],
        ]
        rules.push({
          a,
          b,
          flip,
          lines,
          family: 'map',
          category: 'ตรรกะ',
          split: match,
          level: 'ยากมาก',
          test: (c, p) => target.value(c) === (match(p) ^ flip),
        })
      }
  }
export const levels = ['สุ่ม', 'ง่าย', 'ปานกลาง', 'ยาก', 'ยากมาก']
// New rules are appended so saved hands keep the same rule IDs.
const [, easy, medium, hard, expert] = levels
const rank = (c: Card) => c[0] + 1,
  delta = (c: Card, p: Card) => Math.abs(c[0] - p[0])
const color = (c: Card) => c[1] % 2,
  parity = (c: Card) => rank(c) % 2,
  suitId = (c: Card) => c[1]
const sameSuit = (c: Card, p: Card) => suitId(c) === suitId(p),
  sameRank = (c: Card, p: Card) => rank(c) === rank(p)
const sameColor = (c: Card, p: Card) => color(c) === color(p),
  sameParity = (c: Card, p: Card) => parity(c) === parity(p)
function add(
  level: string,
  category: string,
  family: string,
  title: string,
  detail: string,
  test: Check,
  extra: Hints = {},
) {
  rules.push({
    level,
    category,
    family,
    lines: [
      [title, ''],
      [detail, ''],
    ],
    test,
    ...extra,
  })
}
function conditional(
  level: string,
  category: string,
  family: string,
  lines: string[][],
  test: Check,
  extra: Hints = {},
) {
  rules.push({ level, category, family, lines, test, ...extra })
}
function pair(
  level: string,
  category: string,
  family: string,
  yes: string,
  no: string,
  detail: string,
  test: Check,
  extra: Hints = {},
) {
  add(level, category, family, yes, detail, test, extra)
  add(level, category, family, no, detail, (c, p, q) => !test(c, p, q), extra)
}
const special: Feature[] = [
  { key: 'หน้าไพ่', names: ['A–10', 'J, Q, K'], value: (c) => +(rank(c) > 10) },
  { key: 'ช่วงแต้ม', names: ['5–9', 'A–4 หรือ 10–K'], value: (c) => +(rank(c) < 5 || rank(c) > 9) },
  { key: 'ช่วงแต้ม', names: ['A–6', '7–K'], value: (c) => +(rank(c) > 6) },
  { key: 'ช่วงแต้ม', names: ['A–5', '6–K'], value: (c) => +(rank(c) > 5) },
  { key: 'ดอกไพ่', names: ['♠︎ ♦︎', '♥︎ ♣︎'], value: (c) => +(suitId(c) === 1 || suitId(c) === 2) },
]
// Easy: 24 additional rules.
pair(easy, 'ดอกไพ่', 'suits', 'ลงดอกเดียวกัน', 'ลงคนละดอก', 'ดูดอกเท่านั้น ไม่สนแต้ม', sameSuit)
for (const f of special) {
  pair(
    easy,
    f.key,
    'groups',
    'ลงไพ่กลุ่มเดิม',
    'เปลี่ยนกลุ่มไพ่',
    f.names.join('  กับ  '),
    (c, p) => f.value(c) === f.value(p),
    { split: f.value },
  )
}
for (const n of [3, 4]) {
  pair(
    easy,
    'ช่วงแต้ม',
    'distance',
    'แต้มต่างกันไม่เกิน ' + n,
    'แต้มต่างกันเกิน ' + n,
    'นับระยะห่าง ไม่วนจาก K ไป A',
    (c, p) => delta(c, p) <= n,
  )
}
for (const [name, fn] of [
  ['สีเดียวกัน', sameColor],
  ['คนละสี', (c, p) => !sameColor(c, p)],
  ['ดอกเดียวกัน', sameSuit],
] as [string, (c: Card, p: Card) => boolean][]) {
  add(
    easy,
    'แต้มไพ่',
    'rankOr',
    name + ' หรือแต้มเท่ากัน',
    'ตรงข้อใดข้อหนึ่งก็ลงได้',
    (c, p) => fn(c, p) || sameRank(c, p),
  )
}
add(
  easy,
  'แต้มไพ่',
  'rankOr',
  'เปลี่ยนทั้งสีและแต้ม',
  'ต้องต่างจากใบก่อนทั้งสองอย่าง',
  (c, p) => !sameColor(c, p) && !sameRank(c, p),
)
for (const [n, name] of ['คู่', 'คี่'].entries()) {
  add(
    easy,
    'คู่คี่',
    'suitParity',
    'ดอกเดิมหรือแต้ม' + name,
    'ตรงข้อใดข้อหนึ่งก็ลงได้',
    (c, p) => sameSuit(c, p) || parity(c) === n,
  )
  add(
    easy,
    'คู่คี่',
    'suitParity',
    'ต่างดอกและแต้ม' + name,
    'ต้องตรงทั้งสองข้อ',
    (c, p) => !sameSuit(c, p) && parity(c) === n,
  )
}
// Medium: 24 cross-property rules, 8 distances, 8 combinations and 8 comparisons.
for (const f of special.slice(0, 2))
  for (const g of features.slice(0, 3)) {
    for (const [source, target] of [
      [f, g],
      [g, f],
    ])
      for (const flip of [0, 1]) {
        const lines = [0, 1].map((i) => [
          'ใบก่อน ' + source.names[i],
          'ลง ' + target.names[i ^ flip],
        ])
        conditional(
          medium,
          f.key,
          'cross',
          lines,
          (c, p) => target.value(c) === (source.value(p) ^ flip),
          { split: source.value },
        )
      }
  }
for (const [lo, hi] of [
  [1, 4],
  [1, 5],
  [2, 5],
  [3, 6],
]) {
  const band = lo + '–' + hi + ' แต้ม'
  pair(
    medium,
    'คำนวณ',
    'distance',
    'ระยะห่าง ' + band,
    'ระยะห่างนอกช่วง ' + band,
    'เอาแต้มมากลบแต้มน้อย',
    (c, p) => delta(c, p) >= lo && delta(c, p) <= hi,
  )
}
for (const a of [0, 1])
  for (const b of [0, 1])
    for (const all of [false, true]) {
      const head = (a ? 'สีเดิม' : 'สลับสี') + (all ? ' และ' : ' หรือ') + (b ? 'คู่คี่เดิม' : 'สลับคู่คี่')
      add(
        medium,
        'ตรรกะ',
        'colorParity',
        head,
        all ? 'ต้องตรงทั้งสองข้อ' : 'ตรงอย่างน้อยหนึ่งข้อ',
        (c, p) => {
          const x = sameColor(c, p) === !!a,
            y = sameParity(c, p) === !!b
          return all ? x && y : x || y
        },
      )
    }
for (const [name, fn] of [
  ['สีเดียวกัน', sameColor],
  ['คนละสี', (c, p) => !sameColor(c, p)],
  ['ดอกเดียวกัน', sameSuit],
  ['คู่คี่เดิม', sameParity],
] as [string, (c: Card, p: Card) => boolean][]) {
  for (const up of [false, true]) {
    add(
      medium,
      'แต้มไพ่',
      'compare',
      name + ' หรือ' + (up ? 'เพิ่ม' : 'ลด') + ' 1–4 แต้ม',
      'ตรงข้อใดข้อหนึ่งก็ได้ ไม่วน A กับ K',
      (c, p) => fn(c, p) || (delta(c, p) <= 4 && (up ? rank(c) > rank(p) : rank(c) < rank(p))),
    )
  }
}
// Hard: remainders, suit switches and two-way conditions.
for (const [name, fn] of [
  ['ผลรวม', (c, p) => rank(c) + rank(p)],
  ['ผลต่าง', delta],
] as [string, (c: Card, p: Card) => number][]) {
  for (const mod of [3, 4, 5])
    for (let n = 0; n < mod; n++) {
      const allowed = mod === 4 && n === 3 ? [0, 3] : mod === 5 ? [n, (n + 1) % mod] : [n]
      const detail = 'เศษต้องเป็น ' + allowed.join(' หรือ ')
      add(
        hard,
        'คำนวณ',
        'mod' + name,
        name + 'หารด้วย ' + mod,
        detail,
        (c, p) => allowed.includes(fn(c, p) % mod),
        {
          tips: [
            name === 'ผลรวม' ? 'บวกแต้มใบก่อนกับใบที่ลองลง' : 'เอาแต้มมากลบแต้มน้อยก่อนหาร',
            'A = 1 · J = 11 · Q = 12 · K = 13',
          ],
        },
      )
    }
}
for (let suit = 0; suit < 4; suit++)
  for (const g of features.slice(1, 3))
    for (const flip of [0, 1]) {
      const match = (c: Card) => +(suitId(c) === suit)
      conditional(
        hard,
        'ดอกไพ่',
        'oneSuit',
        [
          ['ใบก่อน' + suits[suit], 'ลง' + g.names[1 ^ flip]],
          ['ดอกอื่น', 'ลง' + g.names[flip]],
        ],
        (c, p) => g.value(c) === (match(p) ^ flip),
        { split: match },
      )
    }
for (const [a, b] of [
  [0, 1],
  [0, 2],
  [1, 2],
  [3, 1],
]) {
  const f = features[a],
    g = features[b],
    names = ['สี', 'คู่คี่', 'ช่วงแต้ม', 'กลุ่มดอก']
  const detail =
    a === 3 ? 'กลุ่มดอก ♠︎ ♥︎ / ♣︎ ♦︎' : b === 2 ? 'ช่วงแต้ม 1–7 / 8–13' : 'เทียบทั้งสองอย่างกับใบก่อน'
  const title = names[a] + 'กับ' + names[b]
  pair(
    hard,
    'ตรรกะ',
    'xor',
    title + ' เปลี่ยนแค่หนึ่ง',
    title + ' เปลี่ยนทั้งคู่หรือคงเดิม',
    detail,
    (c, p) => (f.value(c) === f.value(p)) !== (g.value(c) === g.value(p)),
  )
}
for (const [a, b] of [
  [0, 1],
  [0, 2],
  [1, 0],
  [1, 2],
])
  for (const flip of [0, 1]) {
    const f = features[a],
      g = features[b],
      key = a ? 'คู่คี่' : 'สี'
    conditional(
      hard,
      'ตรรกะ',
      'relative',
      [
        [key + 'เหมือนเดิม', 'ลง' + g.names[flip]],
        [key + 'เปลี่ยน', 'ลง' + g.names[1 ^ flip]],
      ],
      (c, p) => g.value(c) === (Number(f.value(c) !== f.value(p)) ^ flip),
      { tips: ['เทียบ' + key + 'ของใบที่ลองลงกับใบก่อน', 'จากนั้นดูว่าใบที่ลองลงตรงเงื่อนไขไหม'] },
    )
  }
// Expert: q is the older accepted card, p is the newest, c is the candidate.
const memory = { memory: true, tips: ['สองใบซ้ายเรียงจากเก่าไปใหม่', 'นับเฉพาะใบที่ผ่าน ถ้าไม่ผ่านให้ใช้คู่เดิม'] }
for (const [a, label] of ['สี', 'คู่คี่', 'ช่วงแต้ม', 'กลุ่มดอก'].entries()) {
  const f = features[a]
  const detail = ['ข้ามใบล่าสุดไปหนึ่งใบ', 'ข้ามใบล่าสุดไปหนึ่งใบ', 'ช่วงแต้ม 1–7 / 8–13', 'กลุ่มดอก ♠︎ ♥︎ / ♣︎ ♦︎'][
    a
  ]
  pair(
    expert,
    'ความจำ',
    'twoBack',
    label + 'เหมือนใบรองล่าสุด',
    label + 'ต่างจากใบรองล่าสุด',
    detail,
    (c, p, q) => f.value(c) === f.value(q),
    memory,
  )
}
for (const [a, b] of [
  [0, 1],
  [0, 2],
  [1, 0],
  [1, 2],
])
  for (const flip of [0, 1]) {
    const key = a ? 'คู่คี่' : 'สี',
      f = features[a],
      g = features[b]
    conditional(
      expert,
      'ความจำ',
      'pastPair',
      [
        ['สองใบ' + key + 'เหมือนกัน', 'ลง' + g.names[flip]],
        ['สองใบ' + key + 'ต่างกัน', 'ลง' + g.names[1 ^ flip]],
      ],
      (c, p, q) => g.value(c) === (Number(f.value(q) !== f.value(p)) ^ flip),
      { ...memory, splitPair: (p, q) => Number(f.value(q) === f.value(p)) },
    )
  }
export const pools = levels.map((label, n) =>
  rules.flatMap((rule, id) => (!n || rule.level === label ? [id] : [])),
)
