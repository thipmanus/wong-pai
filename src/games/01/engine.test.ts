import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { rules, pools, type Card } from './engine'

test('the 200 rules preserve the approved outcome for every ordered triple of distinct cards', () => {
  expect(pools.map((pool) => pool.length)).toEqual([200, 30, 60, 70, 40])
  const deck = Array.from({ length: 52 }, (_, i): Card => [i % 13, Math.floor(i / 13)])
  const hash = createHash('sha256')
  for (const rule of rules) {
    const bits = Buffer.alloc(16575)
    let offset = 0
    for (const last of deck)
      for (const older of deck)
        if (last !== older)
          for (const next of deck)
            if (next !== last && next !== older) {
              if (rule.test(next, last, older)) bits[offset >> 3] |= 1 << (offset % 8)
              offset++
            }
    hash.update(bits)
  }
  // Golden generated independently from WongPai.html's original predicates.
  expect(hash.digest('hex')).toBe(
    'e2bfa7f5572931a103c4189dd37e530c0e54cca70376150f1358e6fef8a8a4fd',
  )
}, 30000)

test.skipIf(!process.env.HANDOFF)('matches every label and ID in the handoff', () => {
  const reference = JSON.parse(
    readFileSync(process.env.HANDOFF + '/contracts/rules-200.json', 'utf8'),
  )
  expect(JSON.parse(JSON.stringify(rules.map((rule, id) => ({ id, ...rule }))))).toEqual(reference)
})
