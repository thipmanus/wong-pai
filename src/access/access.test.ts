// @vitest-environment jsdom
import { expect, it, beforeEach, vi } from 'vitest'
import { webcrypto, createHash, randomBytes } from 'node:crypto'
import { access } from './access'

const input = '0' + randomBytes(3).readUIntBE(0, 3)
const digest = createHash('sha256').update(input).digest('hex')
const key = 'wongpai.access.v1'
beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('crypto', webcrypto)
  return () => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  }
})
it('accepts only exact remembered schema', () => {
  const gate = access(digest)
  for (const value of [
    '{',
    'null',
    'true',
    '{}',
    '{"version":2,"unlocked":true}',
    '{"unlocked":true,"version":1,"other":4}',
    '{"version":1,"unlocked":1}',
  ]) {
    localStorage.setItem(key, value)
    expect(gate.allowed()).toBe(false)
  }
})
it('ignores invalid and overlapping attempts and remembers success', async () => {
  const gate = access(digest)
  expect(await gate.unlock(input.slice(1))).toBe('invalid')
  const attempt = gate.unlock(input)
  expect(await gate.unlock(input)).toBe('ignored')
  expect(await attempt).toBe('ok')
  expect(JSON.parse(localStorage.getItem(key)!)).toEqual({ version: 1, unlocked: true })
  expect(access(digest).allowed()).toBe(true)
  localStorage.setItem('other', 'preserved')
  expect(gate.lock()).toBe(true)
  expect(localStorage.length).toBe(1)
  expect(gate.allowed()).toBe(false)
})
it('cancels pending unlock when locked', async () => {
  const gate = access(digest)
  const attempt = gate.unlock(input)
  gate.lock()
  expect(await attempt).toBe('ignored')
  expect(gate.allowed()).toBe(false)
})
it('falls back to this tab on blocked storage, locks even if removal fails', async () => {
  const gate = access(digest)
  const fail = () => {
    throw Error('blocked')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(fail)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(fail)
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(fail)
  expect(gate.allowed()).toBe(false)
  expect(await gate.unlock(input)).toBe('temporary')
  expect(gate.allowed()).toBe(true)
  expect(gate.lock()).toBe(false)
  expect(gate.allowed()).toBe(false)
  expect(access(digest).allowed()).toBe(false)
})
it('fails closed if Web Crypto is missing', async () => {
  vi.stubGlobal('crypto', {})
  const gate = access(digest)
  expect(await gate.unlock(input)).toBe('unavailable')
  expect(gate.allowed()).toBe(false)
})
