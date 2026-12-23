import { expect, it, vi } from 'vitest'
import { update } from './updates'

const base = 'https://example.com/party/'
const hub = { url: base + '#/', id: 'a' }
const same = { url: base + 'index.html#/game/02', id: 'b' }
const sibling = { url: base + 'sibling/', id: 'c' }
const activate = vi.fn(async () => {})
it('consents only from this app and defers concurrent clients and incomplete installs', async () => {
  expect(await update(base, hub, [hub, same], true, activate)).toBe('busy')
  expect(await update(base, hub, [hub], false, activate)).toBe('incomplete')
  expect(await update(base, sibling, [hub], true, activate)).toBe('busy')
  expect(await update(base, hub, [], true, activate)).toBe('busy')
  expect(activate).not.toHaveBeenCalled()
  expect(await update(base, hub, [hub, sibling], true, activate)).toBe('updating')
  expect(activate).toHaveBeenCalledOnce()
})
