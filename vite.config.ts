import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { config } from './src/access/config.ts'

export default defineConfig(({ isPreview }) => {
  if (isPreview) return { base: './' }
  const file = process.env.WONGPAI_ACCESS
  const access = config(file ? readFileSync(file, 'utf8') : '')
  return { base: './', define: { __WONGPAI_VERIFIER__: JSON.stringify(access.hex) } }
})
