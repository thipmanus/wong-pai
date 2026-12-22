import { rules, pools, levels, type Card } from './engine'
type Example = [Card, Card, Card, Card | null]
export interface Round {
  screen: 'home' | 'rule' | 'hide' | 'pass' | 'guess' | 'win' | 'lost' | 'stop'
  count: number
  mode: number
  id: number | null
  turn: number
  options: number[]
  used: number[]
  chosen: number | null
  seen: number[][]
  ex: Example[]
}
const deck: Card[] = Array.from({ length: 52 }, (_, n) => [n % 13, Math.floor(n / 13)])
function pick<T>(a: T[]) {
  return a[Math.floor(Math.random() * a.length)]
}
function mix<T>(a: T[]) {
  a = [...a]
  for (let k = a.length - 1; k > 0; k--) {
    const m = Math.floor(Math.random() * (k + 1))
    ;[a[k], a[m]] = [a[m], a[k]]
  }
  return a
}
export function examples(id: number): Example[] {
  const rule = rules[id],
    seen = new Set()
  const take = (filter: (c: Card) => boolean) => {
    const card = pick(deck.filter((c) => !seen.has(c) && filter(c)))
    if (!card) throw Error('No sample for ' + id)
    seen.add(card)
    return card
  }
  return [1, 0].map((n) => {
    const p = take((c) => !rule.split || rule.split(c) === n)
    const q = rule.memory ? take((c) => !rule.splitPair || rule.splitPair(p, c) === n) : null
    const yes = take((c) => rule.test(c, p, q ?? p)),
      no = take((c) => !rule.test(c, p, q ?? p))
    return [p, yes, no, q]
  })
}
const weights = [0, 25, 40, 25, 10]
export function randomMode(value = Math.random()) {
  let n = value * 100
  for (let i = 1; i < weights.length; i++) {
    n -= weights[i]
    if (n < 0) return i
  }
  return 4
}
export const start = (count: number): Round => ({
  screen: 'home',
  count,
  options: [],
  ex: [],
  mode: 0,
  id: null,
  used: [],
  turn: 1,
  chosen: null,
  seen: [[], [], [], [], []],
})
function nextRule(v: Round) {
  const k = v.mode || randomMode(),
    pool = pools[k]
  if (v.seen[k].length >= pool.length) v.seen[k] = []
  const prior = new Set(v.seen[k])
  const candidates = pool.filter((id) => !prior.has(id) && (prior.size > 0 || id !== v.id))
  const id = pick(candidates)
  v.seen[k].push(id)
  return id
}
export function draw(v: Round) {
  v.id = nextRule(v)
  v.ex = examples(v.id)
  v.screen = 'rule'
  v.turn = 1
  v.used = []
  v.chosen = null
  v.options = []
}
export function choices(v: Round) {
  if (v.id === null) return
  const f = rules[v.id]
  const pool = pools[levels.indexOf(f.level)].filter((id) => id !== v.id && !v.used.includes(id))
  function similarity(x: (typeof rules)[number]) {
    let score = Math.random() * 3
    if (x.family === f.family) score += 5
    if (x.category === f.category) score += 3
    if (f.a !== undefined && x.a === f.a) score += 3
    if (f.b !== undefined && x.b === f.b) score += 2
    return score
  }
  const pair = pool
    .map((id) => ({ id, score: similarity(rules[id]) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.id)
  v.used.push(...pair)
  v.options = mix([v.id, ...pair])
  v.chosen = null
}
export function submit(v: Round) {
  if (v.screen !== 'guess' || v.chosen === null) return
  if (v.options[v.chosen] === v.id) v.screen = 'win'
  else if (v.turn >= v.count) v.screen = 'lost'
  else {
    v.turn++
    choices(v)
    v.screen = 'pass'
  }
}
export function cover(v: Round) {
  if (v.screen === 'rule') v.screen = 'hide'
  else if (v.screen === 'guess') {
    v.screen = 'pass'
    v.chosen = null
  }
}
