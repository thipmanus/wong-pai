import { build, preview } from 'vite'
import { createHash } from 'node:crypto'
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
const value = process.env.WONGPAI_E2E_INPUT
if (!value) throw Error('Use npm run e2e')
const file = resolve('artifacts/ci/access.json')
mkdirSync('artifacts/ci', { recursive: true })
writeFileSync(
  file,
  JSON.stringify({
    version: 1,
    algorithm: 'SHA-256',
    encoding: 'UTF-8',
    hex: createHash('sha256').update(value).digest('hex'),
    unlockKey: 'wongpai.access.v1',
  }),
)
process.env.WONGPAI_ACCESS = file
const options = { build: { outDir: 'artifacts/ci/dist' } }
await build(options)
await preview({
  ...options,
  base: '/wong-pai/',
  preview: { host: '127.0.0.1', port: 4174, strictPort: true },
})
