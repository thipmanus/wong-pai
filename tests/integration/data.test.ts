import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// Fixed digests from the approved handoff's reference-sha256.json.
// The runtime assets must preserve the complete texts, endpoint labels and ID order.
test.each([
  ['03/data/roles.json', '6455a4fa8198ed80d5751539c37ab5dfb327e523fa334f4e6f7f37761c59cdb2'],
  ['04/data/topics.json', '763e3f451dc1c513ee0e2d34e92d3288373a72ff43d4c9f758d358635fafb5d0'],
])('original data intact in %s', (path, expected) => {
  const data = readFileSync('src/games/' + path, 'utf8').replaceAll('\r\n', '\n')
  expect(createHash('sha256').update(data).digest('hex')).toBe(expected)
})
