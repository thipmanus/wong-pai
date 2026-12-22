const gold = '#ffda88',
  white = '#fff9e9',
  mute = '#b9d7cc',
  ink = '#102929',
  red = '#d83843',
  green = '#59edb1',
  coral = '#ff837a'
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
const paths = [
  'M0 -11C-2 -8 -10 -4 -10 2C-10 8 -4 9 -1 5Q-1 9 -5 11H5Q1 9 1 5C4 9 10 8 10 2C10 -4 2 -8 0 -11',
  'M0 10C-2 7 -11 1 -11 -5C-11 -11 -4 -13 0 -7C4 -13 11 -11 11 -5C11 1 2 7 0 10',
  'M-3 -1A5.8 5.8 0 1 1 3 -1A5.6 5.6 0 1 1 1 5Q1 9 5 11H-5Q-1 9 -1 5A5.6 5.6 0 1 1 -3 -1',
  'M0 -12L9 0L0 12L-9 0Z',
]
const icons = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  ok: 'M5 12l5 5L20 7',
  x: 'M6 6l12 12M18 6L6 18',
  del: 'M9 5h12v14H9l-7 -7zM12 9l6 6m0 -6l-6 6',
  time: 'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2',
  scan: 'M3 8V5q0 -2 2 -2h3M16 3h3q2 0 2 2v3M3 16v3q0 2 2 2h3M16 21h3q2 0 2 -2v-3M7 12l3 3 7 -7',
  unlock: 'M6 10h12q2 0 2 2v7q0 2 -2 2H6q-2 0 -2 -2v-7q0 -2 2 -2M8 10V7a4 4 0 0 1 8 -1M12 15v2',
}
const esc = (s: unknown) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const rect = (
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  f: string,
  s = 'none',
  sw = 1,
) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  f +
  '" stroke="' +
  s +
  '" stroke-width="' +
  sw +
  '"/>'
const text = (x: number, y: number, s: string | number, z = 16, c = white, b = 700, a = 'middle') =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="' +
  a +
  '" font-weight="' +
  b +
  '" font-size="' +
  z +
  '" fill="' +
  c +
  '">' +
  esc(s) +
  '</text>'
const group = (x: number, y: number, s: string, k = 1, r = 0) =>
  '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + k + ')">' + s + '</g>'
const line = (d: string, c: string, w = 1, f = 'none') =>
  '<path d="' +
  d +
  '" fill="' +
  f +
  '" stroke="' +
  c +
  '" stroke-width="' +
  w +
  '" stroke-linecap="round" stroke-linejoin="round"/>'
const circle = (x: number, y: number, r: number, f: string, s = 'none', w = 1) =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="' +
  f +
  '" stroke="' +
  s +
  '" stroke-width="' +
  w +
  '"/>'
const icon = (name: keyof typeof icons, x: number, y: number, z = 22, c = white, w = 2) =>
  group(x - z / 2, y - z / 2, line(icons[name], c, w), z / 24)
const suit = (i: number, x: number, y: number, r: number, c?: string) =>
  group(x, y, line(paths[i], 'none', 0, c || (i % 2 ? red : ink)), r / 22)
const star = (x: number, y: number, z: number, c = gold) =>
  group(x, y, line('M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9', 'none', 0, c), z / 18)
const btn = (id: string, label: string, s: string, pressed?: boolean) =>
  '<g role="button" ' +
  (pressed == null ? '' : 'aria-pressed="' + pressed + '" ') +
  'tabindex="0" aria-label="' +
  esc(label) +
  '" data-act="' +
  id +
  '">' +
  s +
  '</g>'
const svg = (w: number, h: number, s: string) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
  w +
  ' ' +
  h +
  '" font-family="Arial,Thai,sans-serif">' +
  s +
  '</svg>'
const eye = (x: number, y: number, k: number) =>
  group(
    x,
    y,
    line('M-28 0 Q0 -30 28 0 Q0 30 -28 0Z', gold, 2) +
      circle(0, 0, 10, gold) +
      circle(0, 0, 5, ink) +
      circle(3, -3, 2, white) +
      [-1, 1]
        .map((d) =>
          group(
            0,
            0,
            line('M0 -19v-9M-10 -17l-4 -7M10 -17l4 -7M-19 -13l-4 -4M19 -13l4 -4', gold, 1.6),
            1,
            d < 0 ? 180 : 0,
          ),
        )
        .join(''),
    k,
  )
function back() {
  let s =
    rect(-55, -76, 110, 152, 10, '#102838', '#edc570', 2) +
    rect(-50, -71, 100, 142, 7, 'url(#net)', '#c5a162')
  s += line('M0 -66L45 0L0 66L-45 0Z M0 -57L38 0L0 57L-38 0Z', '#ad9156', 0.9, '#11343a')
  for (let i = 0; i < 4; i++) {
    const a = i % 2 ? 1 : -1,
      b = i < 2 ? 1 : -1
    s +=
      star(a * 37, b * 57, 14) +
      circle(37 * a, b * 40, 1.6, gold) +
      line('M' + 45 * a + ' ' + 26 * b + 'v' + 39 * b + 'h' + -24 * a, '#c4a262', 1)
  }
  return (
    s +
    circle(0, 0, 34, '#0d2934', gold, 1) +
    circle(0, 0, 30, 'none', '#987c48') +
    eye(0, 0, 0.81) +
    star(0, 45, 14) +
    star(0, -45, 14)
  )
}
function face(card: [number, number]) {
  const [r, i] = card,
    c = i % 2 ? red : ink
  const a = text(-40, -51, ranks[r], r === 9 ? 18 : 23, c) + suit(i, -40, -39, 13)
  const body = rect(-55, -76, 110, 152, 10, '#fffcf1', '#f0e2c3') + a + group(0, 0, a, 1, 180)
  const pips: Record<number, number[][]> = {
    0: [[0, 0]],
    1: [
      [0, -33],
      [0, 33],
    ],
    2: [
      [0, -41],
      [0, 0],
      [0, 41],
    ],
    3: [
      [-21, -35],
      [21, -35],
      [-21, 35],
      [21, 35],
    ],
    4: [
      [-21, -40],
      [21, -40],
      [0, 0],
      [-21, 40],
      [21, 40],
    ],
  }
  if (pips[r])
    return (
      body +
      pips[r]
        .map(([x, y]) => group(x, y, suit(i, 0, 0, [50, 35, 30, 25, 23][r]), 1, y > 0 ? 180 : 0))
        .join('')
    )
  return body + text(0, 4, ranks[r], 43, c) + suit(i, 0, 29, 26)
}
const def =
  '<defs><radialGradient id="felt" cx=".48" cy=".44" r=".73"><stop stop-color="#146354"/><stop offset="1" stop-color="#052a26"/></radialGradient><pattern id="net" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#102f36"/><path d="M0 0L12 12M12 0L0 12" stroke="#426157" stroke-width=".6"/></pattern><pattern id="grain" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L2 2M2 4L4 2" stroke="#c6ffd2" stroke-opacity=".045" fill="none"/></pattern></defs>'
function fan(y: number) {
  let s = circle(200, y, 105, 'none', '#40786a') + circle(200, y, 112, 'none', '#3e7567')
  for (let j = 0; j < 24; j++) s += group(200, y, line('M0 -119V-126', '#acac6a', 1.2), 1, j * 15)
  for (const side of [-1, 1])
    s += group(200 + 63 * side, y + 8, face(side < 0 ? [0, 1] : [0, 0]), 1.04, side * 22)
  return (
    s +
    group(200, y - 9, back(), 1.15) +
    star(42, y - 78, 18) +
    star(364, y + 44, 19) +
    star(33, y + 15, 8) +
    star(334, y - 96, 9)
  )
}

export {
  gold,
  white,
  mute,
  ink,
  red,
  green,
  coral,
  ranks,
  esc,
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
  def,
  fan,
}
