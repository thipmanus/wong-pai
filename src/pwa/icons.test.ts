import { readFileSync } from 'node:fs'
import { it, expect } from 'vitest'
it('installs in Thai at the manifest base with square PNG icons', () => {
  const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'))
  expect(manifest).toMatchObject({
    name: 'วงไพ่',
    short_name: 'วงไพ่',
    lang: 'th',
    scope: './',
    start_url: './',
    id: './',
    display: 'standalone',
  })
  expect(manifest.icons).toEqual([
    { src: './icons/192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: './icons/512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: './icons/maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ])
  for (const [file, size] of [
    ['192', 192],
    ['512', 512],
    ['maskable', 512],
    ['apple-touch-icon', 180],
  ]) {
    const png = readFileSync('public/icons/' + file + '.png')
    expect(png.toString('ascii', 1, 4)).toBe('PNG')
    expect(png.readUInt32BE(16)).toBe(size)
    expect(png.readUInt32BE(20)).toBe(size)
  }
})
