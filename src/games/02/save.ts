export const legacyKey = 'table-duo-target'
export function valid(value: unknown, players: number): value is number {
  return (
    Number.isInteger(players) &&
    players >= 2 &&
    players <= 8 &&
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 20
  )
}
export function migrate(raw: string) {
  if (raw === '0') return null
  const payload = Number(raw)
  if (String(payload) !== raw || !valid(payload, 8)) throw Error('Invalid legacy D20')
  return { payload, players: 8 }
}
