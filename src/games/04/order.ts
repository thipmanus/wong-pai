import prompts from './data/topics.json'
export interface Game {
  order: number[]
  pos: number
}
export const total = prompts.length
export const legacyKey = 'wongpai.riangjai.1000.v1'
function shuffle(a: number[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
function newOrder() {
  // Spread every topic family over 40 batches, each with 25 distinct groups.
  const short = seq(8).map((g) => shuffle(seq(10).map((i) => 10 * g + i)))
  const groups = seq(23).map((g) => {
    const scene = shuffle(seq(8)),
      axis = shuffle(seq(5))
    return seq(40).map((i) => 80 + 40 * g + scene[i % 8] * 5 + axis[i % 5])
  })
  const cards: number[] = []
  let small: number[] = []
  for (let i = 0; i < 40; i++) {
    if (!small.length) small = shuffle(seq(8))
    const batch = groups.map((g) => g[i])
    batch.push(short[small.pop()!].pop()!, short[small.pop()!].pop()!)
    shuffle(batch)
    if (i > 0) {
      const last = cards.slice(-5).map((id) => prompts[id].category)
      for (let j = 0; j < 5; j++) {
        if (last.slice(j).includes(prompts[batch[j]].category)) {
          const k = batch.findIndex((v, at) => at >= 5 && !last.includes(prompts[v].category))
          ;[batch[k], batch[j]] = [batch[j], batch[k]]
        }
      }
    }
    cards.push(...batch)
  }
  return cards
}
export function begin(): Game {
  return { order: newOrder(), pos: 0 }
}
export function valid(value: unknown): value is Game {
  const s = value as Game
  return (
    !!s &&
    Number.isInteger(s.pos) &&
    s.pos >= 0 &&
    s.pos < total &&
    Array.isArray(s.order) &&
    s.order.length === total &&
    new Set(s.order).size === total &&
    s.order.every((i) => Number.isInteger(i) && i >= 0 && i < total)
  )
}

export function migrate(raw: string) {
  const payload: unknown = JSON.parse(raw)
  if (payload === null) return null
  if (!valid(payload)) throw Error('Invalid order')
  return { players: 8, payload }
}
