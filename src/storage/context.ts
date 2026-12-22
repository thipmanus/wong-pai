import type { Context, RouteModule } from '../app/types'
import { keyFor, session, type Store } from './game'
import { preferences } from './preferences'

function resumable(id: string, payload: unknown) {
  return (
    payload != null &&
    !(id === '03' && payload === 0) &&
    !(
      id === '01' &&
      typeof payload === 'object' &&
      'screen' in payload &&
      payload.screen === 'home'
    )
  )
}

function active(store: Store, id: string) {
  try {
    const raw = store.getItem(keyFor(id))
    if (raw !== null) {
      const record = JSON.parse(raw)
      return record?.schemaVersion === 1 && resumable(id, record.payload)
    }
    // Show a resume hint for older games before their first lazy migration.
    switch (id) {
      case '01': {
        const screen = JSON.parse(store.getItem('readTable1') ?? 'null')?.screen
        return Boolean(screen) && screen !== 'home'
      }
      case '02':
        return Number(store.getItem('table-duo-target')) > 0
      case '03':
        return JSON.parse(store.getItem('wongpai.liam.v11') ?? 'null')?.[1] > 0
      case '04':
        return Boolean(JSON.parse(store.getItem('wongpai.riangjai.1000.v1') ?? 'null')?.order)
      case '05':
        return Number(store.getItem('wongpai.thaewtaek.v1')) > 0
      case '09':
        return JSON.parse(store.getItem('wongpai.khraifang.v1') ?? 'null')?.bid > 0
      case '10':
        return Number(store.getItem('wongpai.bluff.v1')) > 0
    }
  } catch {}
  return false
}

export function gameContext(
  store: Store,
  id: string,
  codec: Pick<RouteModule, 'legacyKey' | 'migrate' | 'valid'>,
  base: Pick<Context, 'root' | 'signal' | 'go' | 'lock'>,
  warn: (message: string) => void,
): Context {
  const prefs = preferences(store)
  function count() {
    try {
      return prefs.count()
    } catch {
      warn('อ่านจำนวนผู้เล่นไม่ได้ ใช้ 8 คนชั่วคราว')
      return 8
    }
  }
  const game = session(store, id, codec)
  function update(write: () => void) {
    if (base.signal.aborted) return false
    try {
      write()
      return true
    } catch {
      warn('บันทึกไม่สำเร็จ ตรวจพื้นที่ว่างหรือเปิดเกมอีกครั้งเพื่ออ่านข้อมูลล่าสุด')
      return false
    }
  }
  const ctx: Context = {
    ...base,
    get guideN() {
      return count()
    },
    get ended() {
      return game.ended
    },
    n:
      game.current && (id !== '01' || resumable(id, game.current.payload))
        ? game.current.players
        : count(),
    saved: game.current?.payload ?? null,
    active: (target) => active(store, target),
    setCount: (n) =>
      update(() => {
        prefs.setCount(n)
        if (id === 'guide' || id === 'hub') ctx.n = n
      }),
    save: (payload, players = ctx.n) =>
      update(() => {
        game.save(payload, players)
        ctx.saved = payload
        ctx.n = players
      }),
    end: () =>
      update(() => {
        game.end()
        ctx.n = count()
        ctx.saved = null
      }),
  }
  return ctx
}
