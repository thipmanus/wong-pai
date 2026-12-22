type Vec = number[]
const add = (a: Vec, b: Vec) => a.map((x, i) => x + b[i]),
  sub = (a: Vec, b: Vec) => a.map((x, i) => x - b[i]),
  mul = (a: Vec, k: number) => a.map((x) => x * k)
const dot = (a: Vec, b: Vec) => a.reduce((s, x, i) => s + x * b[i], 0),
  unit = (a: Vec) => mul(a, 1 / Math.sqrt(dot(a, a)))
const cross = ([a, b, c]: Vec, [x, y, z]: Vec) => [b * z - c * y, c * x - a * z, a * y - b * x]
const center = (pts: Vec[]) => mul(pts.reduce(add), 1 / pts.length)
function solid() {
  const verts: Vec[] = [],
    phi = (1 + Math.sqrt(5)) / 2
  for (const a of [-1, 1]) for (const b of [-phi, phi]) verts.push([0, a, b], [b, 0, a], [a, b, 0])
  const tris: Vec[] = []
  const edge = (a: number, b: number) =>
    Math.abs(dot(sub(verts[a], verts[b]), sub(verts[a], verts[b])) - 4) < 1e-6
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      if (edge(i, j))
        for (let k = j + 1; k < 12; k++) if (edge(i, k) && edge(j, k)) tris.push([i, j, k])
  const vertices = verts.map(unit),
    faces = tris
  return faces.map((f) => {
    const pts = f.map((i) => vertices[i]),
      z = unit(center(pts)),
      x = unit(sub(pts[0], center(pts))),
      y = cross(z, x)
    return pts.sort((a, b) => Math.atan2(dot(y, a), dot(x, a)) - Math.atan2(dot(y, b), dot(x, b)))
  })
}
const faces = solid()
export function frame(value = 0, t = 1) {
  const f = faces,
    selected = Math.max(0, value - 1),
    front = f[selected],
    Z = unit(center(front)),
    Y = unit(sub(center(front), front[0])),
    X = cross(Y, Z)
  const u = (1 - t) ** 2,
    angle = u * 4 * Math.PI,
    beta = u * 6 * Math.PI
  const rot = (p: Vec) => {
    const x = dot(X, p),
      y = dot(Y, p),
      z = dot(Z, p)
    const a = x * Math.cos(angle) - y * Math.sin(angle),
      b = x * Math.sin(angle) + y * Math.cos(angle)
    return [a, b * Math.cos(beta) - z * Math.sin(beta), b * Math.sin(beta) + z * Math.cos(beta)]
  }
  let art =
    '<circle r="119" stroke="#b6bd82" opacity=".44" fill="none"/><circle r="113" stroke="#b6bd82" opacity=".25" fill="none" stroke-dasharray="2 5"/>'
  for (const x of [-139, 139])
    art +=
      '<path transform="translate(' +
      x +
      ' 0)" d="M0 -11 Q1 -1 8 0 Q1 1 0 11 Q-1 1 -8 0 Q-1 -1 0 -11" fill="#ffdc89"/>'
  const visible = f
    .map((pts, k) => ({ pts: pts.map(rot), k }))
    .map((o) => ({ ...o, N: unit(center(o.pts)) }))
    .filter((o) => o.N[2] > 0.0001)
    .sort((a, b) => a.N[2] - b.N[2])
  for (const { pts, N, k } of visible) {
    const light = Math.max(0, dot(N, [-0.38, -0.62, 0.68])),
      l = [9 + light * 25, 56 + light * 116, 59 + light * 76].map(Math.round).join(',')
    const points = pts.map(([x, y]) => [x * 106, y * 106].join(',')).join(' ')
    art +=
      '<polygon points="' +
      points +
      '" stroke-linejoin="round" stroke="#f1ce82" stroke-width="1.5" fill="rgb(' +
      l +
      ')"/>'
    const c = center(pts)
    let w = unit(sub(pts[0], c)),
      v = cross(N, w)
    if (k === selected && t === 1) {
      w = [0, -1, 0]
      v = [1, 0, 0]
    }
    if (N[2] > 0.21) {
      const big = k === selected && t === 1
      art +=
        '<text text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="' +
        (big ? 39 : 24) +
        '" transform="matrix(' +
        [v[0], v[1], -w[0], -w[1], c[0] * 106, c[1] * 106].join(' ') +
        ')" y=".34em" fill="' +
        (big ? '#fff7cf' : '#c1f5dd') +
        '" opacity="' +
        (big ? 1 : 0.62) +
        '">' +
        (big && !value ? '?' : k + 1) +
        '</text>'
    }
  }
  return art
}
