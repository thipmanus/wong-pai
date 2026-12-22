import { levels, pools, rules, type Card } from './engine'
import { cover, type Round } from './round'
export const legacyKey = 'readTable1'
function integer(n: unknown, min: number, max: number): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max
}
function unique(values: unknown): values is number[] {
  return (
    Array.isArray(values) &&
    new Set(values).size === values.length &&
    values.every((id) => integer(id, 0, rules.length - 1))
  )
}
function card(value: unknown): value is Card {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    integer(value[0], 0, 12) &&
    integer(value[1], 0, 3)
  )
}
export function valid(value: unknown, players: number): value is Round {
  if (!value || typeof value !== 'object') return false
  const v = value as Round
  if (
    !integer(v.count, 2, 12) ||
    v.count + 1 !== players ||
    !integer(v.turn, 1, v.count) ||
    !integer(v.mode, 0, 4)
  )
    return false
  if (
    !Array.isArray(v.seen) ||
    v.seen.length !== 5 ||
    v.seen[0]?.length !== 0 ||
    !v.seen.every((ids, k) => unique(ids) && ids.every((id) => pools[k].includes(id)))
  )
    return false
  if (!unique(v.used) || !unique(v.options) || !Array.isArray(v.ex)) return false
  const id = v.id
  if (
    id !== null &&
    (!integer(id, 0, rules.length - 1) || !v.seen[levels.indexOf(rules[id].level)].includes(id))
  )
    return false
  if (v.screen === 'home')
    return !v.used.length && !v.options.length && !v.ex.length && v.turn === 1 && v.chosen === null
  if (id === null || !['rule', 'hide', 'pass', 'guess', 'stop', 'win', 'lost'].includes(v.screen))
    return false
  const rule = rules[id]
  if (
    v.ex.length !== 2 ||
    !v.ex.every((row) => {
      if (!Array.isArray(row) || row.length !== 4) return false
      const [p, a, b, q] = row
      return (
        card(p) &&
        card(a) &&
        card(b) &&
        (rule.memory ? card(q) : q === null) &&
        rule.test(a, p, q ?? p) &&
        !rule.test(b, p, q ?? p)
      )
    })
  )
    return false
  if (new Set(v.ex.flat().filter(Boolean).map(String)).size !== (rule.memory ? 8 : 6)) return false
  if (!v.options.length)
    return (
      ['rule', 'hide', 'stop'].includes(v.screen) &&
      !v.used.length &&
      v.turn === 1 &&
      v.chosen === null
    )
  if (
    v.screen === 'rule' ||
    v.screen === 'hide' ||
    v.used.includes(id) ||
    v.used.length !== 2 * v.turn ||
    v.used.some((i) => rules[i].level !== rule.level)
  )
    return false
  if (v.options.length !== 3 || ![id, ...v.used.slice(-2)].every((i) => v.options.includes(i)))
    return false
  if (v.chosen !== null && !integer(v.chosen, 0, 2)) return false
  if (v.screen === 'win') return v.chosen !== null && v.options[v.chosen] === id
  if (v.screen === 'lost')
    return v.turn === v.count && v.chosen !== null && v.options[v.chosen] !== id
  return v.screen !== 'pass' || v.chosen === null
}
export function migrate(raw: string) {
  const payload = JSON.parse(raw)
  if (!payload || !integer(payload.count, 2, 12)) throw Error('Invalid legacy round')
  if (payload.screen === 'home') {
    if (!('ex' in payload)) payload.ex = []
    if (!('options' in payload)) payload.options = []
  }
  if (!('seen' in payload)) {
    payload.seen = [[], [], [], [], []]
    if (integer(payload.id, 0, rules.length - 1))
      payload.seen[levels.indexOf(rules[payload.id].level)].push(payload.id)
  }
  const players = payload.count + 1
  if (!valid(payload, players)) throw Error('Invalid legacy round')
  cover(payload)
  return { payload, players }
}
