// Run with Node 24. The reference host exposes only verified HTML on loopback.
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { readFileSync, mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const dir = process.env.HANDOFF
if (!dir) throw Error('Set HANDOFF to the original reference package')
const mode = process.argv[2]
assert(mode === 'expected' || mode === 'actual', 'Choose expected or actual')
const ref = mode === 'expected'
const limit = process.argv.includes('--m1') ? 9 : 26
const output = process.env.WONGPAI_VISUAL_DIR ?? join('artifacts', limit === 9 ? 'm1' : 'visual')
const folder = join(output, mode)
const manifest = JSON.parse(readFileSync(join(dir, 'reference-sha256.json'), 'utf8'))
const allRows = readFileSync(join(dir, 'qa/states.csv'), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1, limit + 1)
  .map((r) => r.split(','))
assert.equal(allRows.length, limit)
const requested = process.env.WONGPAI_VISUAL_STATE?.split(',')
const rows = requested ? allRows.filter(([id]) => requested.includes(id)) : allRows
assert(rows.length, 'Unknown visual state')
const files = new Map<string, Buffer>()
for (const [, name] of rows) {
  const file = 'prototypes/' + name + '.html'
  const data: Buffer = readFileSync(join(dir, file))
  assert.equal(createHash('sha256').update(data).digest('hex'), manifest[file])
  files.set('/' + name + '.html', data)
}
const sizes = [
  [320, 660],
  [375, 812],
  [390, 844],
  [430, 932],
  [1280, 900],
]
const singleProcess = process.env.WONGPAI_CHROMIUM_SINGLE_PROCESS === '1'
const launch = () => chromium.launch({ args: singleProcess ? ['--single-process'] : [] })
const browser = await launch()
try {
  const environment = JSON.stringify({
    engine: browser.version(),
    platform: process.platform,
    locale: 'th-TH',
    dpr: 1,
  })
  const baseline = join(output, 'baseline.json')
  if (ref)
    assert(
      !existsSync(baseline),
      'Keep the original baseline. Use a new evidence directory for a new run.',
    )
  else assert.equal(readFileSync(baseline, 'utf8'), environment)
  const server = ref
    ? createServer((req, res) => {
        const body = files.get(req.url ?? '')
        res.writeHead(body ? 200 : 404, { 'Content-Type': 'text/html;charset=utf-8' })
        res.end(body)
      })
    : (await preview({ preview: { port: 4212, host: '127.0.0.1', strictPort: true } })).httpServer
  try {
    if (ref) await new Promise<void>((resolve) => server.listen(4211, '127.0.0.1', resolve))
    for (const [width, height] of sizes) {
      const size = width + 'x' + height
      const path = join(folder, size),
        full = join(output, 'full', mode, size)
      mkdirSync(path, { recursive: true })
      mkdirSync(full, { recursive: true })
      for (const [id, name, scope] of rows) {
        const captureBrowser = singleProcess ? await launch() : browser
        try {
          const page = await captureBrowser.newPage({
            viewport: { width, height },
            deviceScaleFactor: 1,
            locale: 'th-TH',
            reducedMotion: 'reduce',
          })
          page.setDefaultTimeout(5000)
          await page.addInitScript(
            ({ ref, id }) => {
              if (!ref)
                localStorage.setItem(
                  'wongpai.access.v1',
                  JSON.stringify({ version: 1, unlocked: true }),
                )
              if (id === 'guide') localStorage.setItem('wongpai.guide.n', '6')
              let seed = 777
              Math.random = () =>
                id.startsWith('g02')
                  ? 0.61
                  : (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32
              if (id === 'g10-seat') localStorage.setItem('wongpai.bluff.v1', '5')
            },
            { ref, id },
          )
          const game = id.slice(1, 3)
          const route = id === 'hub' ? '#/' : id === 'guide' ? '#/guide' : '#/game/' + game
          await page.goto(
            ref ? 'http://127.0.0.1:4211/' + name + '.html' : 'http://127.0.0.1:4212/' + route,
          )
          const click = (s: string) => page.locator(s).click()
          const act = (s: string) => click('[data-act="' + s + '"]')
          if (ref && game === '01') await click('#toCards')
          if (ref && game === '02') await click('#toDice')
          if (game === '01' && id !== 'g01-setup') {
            await act('draw')
            if (id !== 'g01-secret') {
              await act('empty')
              await act('ready')
              if (id !== 'g01-handoff') await act('open')
              if (id === 'g01-end') {
                // The fixed draw's answer starts at index 1, then moves to 0.
                await act('guess0')
                await act('submit')
                await act('open')
                await act('guess0')
                await act('submit')
                await page.getByText('จับทางได้แล้ว!', { exact: true }).waitFor()
              }
            }
          }
          if (game === '02' && id !== 'g02-start') {
            await click('#roll')
            await page.locator('#goal').filter({ hasText: '+13' }).waitFor()
            if (id === 'g02-queen') await click('#queen')
          }
          if (id === 'g03-role') await page.getByRole('button', { name: /มือปืน/ }).click()
          if (id === 'g04-end') await click('#end')
          if (game === '05') {
            if (await page.getByText('เริ่มเกม', { exact: true }).count()) await click('#next')
            if (id === 'g05-rule') await page.getByRole('button', { name: /ดอกจิก/ }).click()
          }
          if (id === 'g06-skill') await page.getByRole('button', { name: /ยัดเยียด/ }).click()
          if (id === 'g07-ten') await click('#team')
          if (id === 'g08-fourth') await click('#rob')
          if (game === '09') {
            for (let i = 0; i < 5; i++) await click('#add')
            if (id === 'g09-trap') await click('#trap')
          }
          if (id === 'g10-seat') await page.getByRole('button', { name: /ที่นั่ง 5/ }).click()
          const target = page.locator(
            scope === 'dialog'
              ? 'dialog[open]'
              : id === 'hub'
                ? '#hub'
                : scope === 'main'
                  ? 'main:visible'
                  : '#' + scope,
          )
          await target.waitFor()
          await page.mouse.move(0, 0)
          await page.evaluate(async () => {
            await document.fonts.ready
            await Promise.all([...document.images].map((i) => i.decode()))
            window.scrollTo(0, 0)
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
          })
          await page.screenshot({
            path: join(full, id + '.png'),
            fullPage: true,
            animations: 'disabled',
          })
          const dest = join(path, id + '.png')
          if (id === 'hub') {
            const tiles = [join(full, 'tile1.png'), join(full, 'tile2.png')]
            for (const [i, file] of tiles.entries()) {
              const tile = page.locator('.tile').nth(i)
              // Align each isolated tile to whole CSS pixels. Capture the
              // full page above before changing the tile's raster origin.
              await tile.evaluate((el) => {
                const { x, y } = el.getBoundingClientRect()
                const element = el as HTMLElement
                element.style.position = 'relative'
                element.style.left = Math.round(x) - x + 'px'
                element.style.top = Math.round(y) - y + 'px'
              })
              await tile.screenshot({ path: file, animations: 'disabled' })
            }
            execFileSync(process.env.WONGPAI_PYTHON || 'python3', [
              '-c',
              `from PIL import Image
import sys
a,b=map(Image.open,sys.argv[1:3])
assert a.width==b.width
out=Image.new("RGB",(a.width,a.height+b.height))
out.paste(a)
out.paste(b,(0,a.height))
out.save(sys.argv[3])`,
              ...tiles,
              dest,
            ])
          } else if (id === 'guide') {
            // The sticky count chooser overlays the main content when a
            // locator screenshot scrolls the long panel into view. Crop from
            // the full page at scroll zero to keep the original main scope.
            const box = await target.boundingBox()
            assert(box)
            execFileSync(process.env.WONGPAI_PYTHON || 'python3', [
              '-c',
              `from PIL import Image
import sys
x,y,w,h=map(float,sys.argv[3:])
Image.open(sys.argv[1]).crop((round(x),round(y),round(x+w),round(y+h))).save(sys.argv[2])`,
              join(full, id + '.png'),
              dest,
              ...[box.x, box.y, box.width, box.height].map(String),
            ])
          } else await target.screenshot({ path: dest, animations: 'disabled' })
          await page.close()
        } finally {
          if (singleProcess) await captureBrowser.close()
        }
      }
      console.log(mode, size, rows.length)
    }
    if (ref) writeFileSync(baseline, environment, { flag: 'wx' })
  } finally {
    server.close()
  }
} finally {
  await browser.close()
}
