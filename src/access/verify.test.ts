import { it, expect } from 'vitest'
import { randomBytes, createHash } from 'node:crypto'
import { verify } from './verify'

it('compares raw UTF-8 with no normalization or loss of leading zeroes', async () => {
  const entry = '0' + randomBytes(4).readUInt32BE()
  const digest = createHash('sha256').update(entry).digest('hex')
  expect(await verify(entry, digest)).toBe(true)
  for (const candidate of [entry.slice(1), ' ' + entry, entry + ' ', entry + '\n', '']) {
    expect(await verify(candidate, digest)).toBe(false)
  }
})
