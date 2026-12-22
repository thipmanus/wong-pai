import type { RouteModule } from '../app/types'
type Codec = Pick<RouteModule, 'legacyKey' | 'valid' | 'migrate'>
export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
export const keyFor = (id: string) => 'wongpai.game.' + id
interface Snapshot {
  payload: unknown
  players: number
}

function commit(store: Store, key: string, raw: string | null, record: object) {
  const encoded = JSON.stringify(record)
  if (store.getItem(key) !== raw) throw new Error('Stale save')
  store.setItem(key, encoded)
  if (store.getItem(key) !== encoded) throw new Error('Failed readback')
  return encoded
}

// A null payload is a tombstone. Keep it after an explicit reset or end to
// distinguish a completed game from one that still needs migration.
export function reset(store: Store, id: string, raw: string | null) {
  commit(store, keyFor(id), raw, {
    schemaVersion: 1,
    sessionId: crypto.randomUUID(),
    revision: 1,
    playerCount: null,
    payload: null,
  })
}

export function session(store: Store, id: string, codec: Codec) {
  const key = keyFor(id)
  let current: Snapshot | null = null
  let revision = 0
  let sessionId: string = ''
  let raw = store.getItem(key)
  function validate(next: Snapshot) {
    if (
      !Number.isInteger(next.players) ||
      next.players < 2 ||
      next.players > (id === '01' ? 13 : 8) ||
      next.payload == null ||
      !codec.valid?.(next.payload, next.players)
    )
      throw new Error('Invalid game')
  }
  function write(next: Snapshot | null) {
    if (next) validate(next)
    const record = {
      schemaVersion: 1,
      sessionId: current ? sessionId : crypto.randomUUID(),
      revision: revision + 1,
      playerCount: next?.players ?? null,
      payload: next?.payload ?? null,
    }
    raw = commit(store, key, raw, record)
    current = next
    sessionId = record.sessionId
    revision = record.revision
  }
  if (raw !== null) {
    const record = JSON.parse(raw)
    if (
      record?.schemaVersion !== 1 ||
      typeof record.sessionId !== 'string' ||
      !record.sessionId ||
      !Number.isSafeInteger(record.revision) ||
      record.revision < 1 ||
      record.revision >= Number.MAX_SAFE_INTEGER ||
      (record.payload === null && record.playerCount !== null)
    )
      throw new Error('Unsupported record')
    sessionId = record.sessionId
    revision = record.revision
    if (record.payload !== null) {
      current = { payload: record.payload, players: record.playerCount }
      validate(current)
    }
  } else if (codec.legacyKey && codec.migrate) {
    const legacy = store.getItem(codec.legacyKey)
    if (legacy !== null) write(codec.migrate(legacy))
  }
  return {
    get ended() {
      return raw !== null && current === null
    },
    get current() {
      return current
    },
    save: (payload: unknown, players: number) => write({ payload, players }),
    end: () => write(null),
  }
}
